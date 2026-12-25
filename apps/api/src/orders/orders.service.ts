import { type CreateOrderRequest, OrderStatus, type StockShortage } from '@mini-shop/shared';
import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  DataSource,
  type EntityManager,
  type FindOptionsWhere,
  In,
  QueryFailedError,
  Raw,
} from 'typeorm';
import { calculateTotals } from '../pricing/calculate-totals.ts';
import { Product } from '../products/product.entity.ts';
import { insufficientStock, invalidOrderStatus, priceChanged } from './order.errors.ts';
import { CHECKOUT_ID_CONSTRAINT, Order } from './order.entity.ts';
import { PAYMENT_WINDOW_MINUTES } from './orders.constants.ts';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(private readonly dataSource: DataSource) {}

  async findOne(id: string): Promise<Order> {
    const order = await this.findWithItems(this.dataSource.manager, { id });
    if (!order) {
      throw new NotFoundException('Order not found.');
    }
    return order;
  }

  /** Safe to retry: the same checkoutId always leads to the same order. */
  async create(request: CreateOrderRequest): Promise<Order> {
    try {
      return await this.dataSource.transaction((manager) => this.placeOrder(manager, request));
    } catch (error) {
      // Two requests with one checkoutId but different products do not wait for each other's
      // locks. The unique constraint stops the second one, which then gets the first order.
      if (isDuplicateCheckout(error)) {
        const { checkoutId } = request;
        const existing = await this.findWithItems(this.dataSource.manager, { checkoutId });
        if (existing) {
          return existing;
        }
      }
      throw error;
    }
  }

  async pay(id: string): Promise<Order> {
    await this.dataSource.transaction(async (manager) => {
      await this.lockPendingOrder(manager, id);
      await manager.update(Order, { id }, { status: OrderStatus.Paid });
    });
    return this.findOne(id);
  }

  /** Cancels the order and puts its products back in stock. */
  async cancel(id: string): Promise<Order> {
    await this.dataSource.transaction(async (manager) => {
      await this.lockPendingOrder(manager, id);
      await manager.update(Order, { id }, { status: OrderStatus.Cancelled });

      const order = await this.findWithItems(manager, { id });
      // The same order in which placeOrder locks products, so the two cannot deadlock.
      const items = order!.items.toSorted((a, b) => a.productId - b.productId);
      for (const { productId, quantity } of items) {
        await manager.increment(Product, { id: productId }, 'stock', quantity);
      }
    });
    return this.findOne(id);
  }

  /** Cancels orders that were not paid in time, so their products can be sold again. */
  async cancelExpired(): Promise<void> {
    const expired = await this.dataSource.manager.find(Order, {
      select: { id: true },
      where: {
        status: OrderStatus.Pending,
        // Compared inside the database, because its clock also set createdAt.
        createdAt: Raw((column) => `${column} < now() - make_interval(mins => :minutes)`, {
          minutes: PAYMENT_WINDOW_MINUTES,
        }),
      },
    });
    for (const { id } of expired) {
      try {
        await this.cancel(id);
      } catch (error) {
        // A conflict means the order was paid or cancelled a moment ago, which is fine.
        // After any other failure the next run tries again, and the other orders still continue.
        if (!(error instanceof ConflictException)) {
          this.logger.error(`Could not cancel the expired order ${id}.`, error);
        }
      }
    }
  }

  private async placeOrder(manager: EntityManager, request: CreateOrderRequest): Promise<Order> {
    const { checkoutId, items, expectedTotalCents } = request;

    // Other orders for these products wait here until this transaction ends.
    // Locking in id order prevents two orders from waiting for each other forever.
    const products = await manager.find(Product, {
      where: { id: In(items.map((item) => item.productId)) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });

    // Checked after the lock, so a retry that had to wait sees the finished order.
    const existing = await this.findWithItems(manager, { checkoutId });
    if (existing) {
      return existing;
    }

    const productsById = new Map(products.map((product) => [product.id, product]));
    const shortages: StockShortage[] = items
      .map(({ productId, quantity }) => ({
        productId,
        requested: quantity,
        // A product that no longer exists counts as sold out.
        available: productsById.get(productId)?.stock ?? 0,
      }))
      .filter(({ requested, available }) => requested > available);
    if (shortages.length > 0) {
      throw insufficientStock(shortages);
    }

    const lines = items.map(({ productId, quantity }) => {
      const product = productsById.get(productId)!;
      return {
        productId,
        productName: product.name,
        unitPriceCents: product.priceCents,
        quantity,
      };
    });
    const totals = calculateTotals(lines);
    if (totals.totalCents !== expectedTotalCents) {
      throw priceChanged();
    }

    for (const { productId, quantity } of lines) {
      await manager.decrement(Product, { id: productId }, 'stock', quantity);
    }
    return manager.save(
      manager.create(Order, {
        checkoutId,
        customerName: request.customerName,
        customerEmail: request.customerEmail,
        shippingAddress: request.shippingAddress,
        ...totals,
        items: lines,
      }),
    );
  }

  /** The lock makes a second pay or cancel wait, and then see the new status. */
  private async lockPendingOrder(manager: EntityManager, id: string): Promise<void> {
    const order = await manager.findOne(Order, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!order) {
      throw new NotFoundException('Order not found.');
    }
    if (order.status !== OrderStatus.Pending) {
      throw invalidOrderStatus(order.status);
    }
  }

  private findWithItems(
    manager: EntityManager,
    where: FindOptionsWhere<Order>,
  ): Promise<Order | null> {
    return manager.findOne(Order, {
      where,
      relations: { items: true },
      order: { items: { id: 'ASC' } },
    });
  }
}

function isDuplicateCheckout(error: unknown): boolean {
  return (
    error instanceof QueryFailedError &&
    (error.driverError as { constraint?: string }).constraint === CHECKOUT_ID_CONSTRAINT
  );
}
