import { randomUUID } from 'node:crypto';
import {
  type CartItemRequest,
  type CreateOrderRequest,
  ErrorCode,
  type OrderResponse,
  OrderStatus,
} from '@mini-shop/shared';
import { type INestApplication, Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { Order } from '../src/orders/order.entity.ts';
import { OrdersService } from '../src/orders/orders.service.ts';
import { Product } from '../src/products/product.entity.ts';
import { createTestApp } from './support/create-test-app.ts';
import { resetDatabase } from './support/reset-database.ts';

describe('orders', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let lamp: Product;
  let mug: Product;
  let bottle: Product;

  beforeAll(async () => {
    app = await createTestApp();
    dataSource = app.get(DataSource);
  });

  beforeEach(async () => {
    await resetDatabase(dataSource);
    const bySlug = (slug: string) => dataSource.getRepository(Product).findOneByOrFail({ slug });
    lamp = await bySlug('desk-lamp');
    mug = await bySlug('ceramic-mug');
    bottle = await bySlug('water-bottle');
  });

  afterEach(() => vi.restoreAllMocks());

  afterAll(() => app.close());

  function buildRequest(
    items: CartItemRequest[],
    expectedTotalCents: number,
    overrides: Partial<CreateOrderRequest> = {},
  ): CreateOrderRequest {
    return {
      checkoutId: randomUUID(),
      customerName: 'Anna Smith',
      customerEmail: 'anna@example.com',
      shippingAddress: '12 Main Street',
      items,
      expectedTotalCents,
      ...overrides,
    };
  }

  const twoMugs = () => buildRequest([{ productId: mug.id, quantity: 2 }], 3300);
  const lastBottle = () => buildRequest([{ productId: bottle.id, quantity: 1 }], 2900);

  function post(path: string, body?: object) {
    return request(app.getHttpServer()).post(`/api/orders${path}`).send(body);
  }

  async function createOrder(body: CreateOrderRequest): Promise<OrderResponse> {
    const response = await post('', body).expect(201);
    return response.body as OrderResponse;
  }

  async function stockOf({ id }: Product): Promise<number> {
    return (await dataSource.getRepository(Product).findOneByOrFail({ id })).stock;
  }

  async function statusOf(id: string): Promise<OrderStatus> {
    return (await dataSource.getRepository(Order).findOneByOrFail({ id })).status;
  }

  /** Makes the order look as if it was placed this many minutes ago. */
  async function age(id: string, minutes: number): Promise<void> {
    const createdAt = new Date(Date.now() - minutes * 60_000);
    await dataSource.getRepository(Order).update(id, { createdAt });
  }

  const cancelExpired = () => app.get(OrdersService).cancelExpired();
  const countOrders = () => dataSource.getRepository(Order).count();
  const statusCodes = (responses: { status: number }[]) =>
    responses.map(({ status }) => status).toSorted();

  describe('placing an order', () => {
    it('saves the order and takes the products out of stock', async () => {
      const created = await createOrder(twoMugs());

      expect(created).toMatchObject({
        status: OrderStatus.Pending,
        customerName: 'Anna Smith',
        items: [
          {
            productId: mug.id,
            productName: 'Ceramic mug',
            unitPriceCents: 1400,
            quantity: 2,
            lineTotalCents: 2800,
          },
        ],
        subtotalCents: 2800,
        shippingCents: 500,
        totalCents: 3300,
      });
      expect(await stockOf(mug)).toBe(1);
      await request(app.getHttpServer()).get(`/api/orders/${created.id}`).expect(200, created);
    });

    it('sells several products in one order, with free shipping from $100', async () => {
      const items = [
        { productId: lamp.id, quantity: 2 },
        { productId: mug.id, quantity: 2 },
      ];
      const created = await createOrder(buildRequest(items, 10600));

      expect(created).toMatchObject({
        subtotalCents: 10600,
        shippingCents: 0,
        totalCents: 10600,
      });
      expect([await stockOf(lamp), await stockOf(mug)]).toEqual([6, 1]);
    });

    it('trims the customer details and does not reveal the checkoutId', async () => {
      const created = await createOrder({
        ...twoMugs(),
        customerName: '  Anna Smith ',
        customerEmail: ' anna@example.com ',
      });

      expect(created).toMatchObject({
        customerName: 'Anna Smith',
        customerEmail: 'anna@example.com',
      });
      expect(created).not.toHaveProperty('checkoutId');
    });

    it('changes nothing when one of the products is short', async () => {
      const items = [
        { productId: lamp.id, quantity: 1 },
        { productId: mug.id, quantity: 4 },
      ];
      const response = await post('', buildRequest(items, 9500)).expect(409);

      expect(response.body).toMatchObject({
        code: ErrorCode.InsufficientStock,
        shortages: [{ productId: mug.id, requested: 4, available: 3 }],
      });
      expect(await stockOf(lamp)).toBe(8);
      expect(await stockOf(mug)).toBe(3);
      expect(await countOrders()).toBe(0);
    });

    it('treats a product that does not exist as sold out', async () => {
      const body = buildRequest([{ productId: 9999, quantity: 1 }], 500);
      const response = await post('', body).expect(409);

      expect(response.body).toMatchObject({
        shortages: [{ productId: 9999, requested: 1, available: 0 }],
      });
    });

    it('refuses the order when the price changed after the user saw it', async () => {
      await dataSource.getRepository(Product).update(mug.id, { priceCents: 1500 });

      const response = await post('', twoMugs()).expect(409);

      expect(response.body).toMatchObject({ code: ErrorCode.PriceChanged });
      expect(await stockOf(mug)).toBe(3);
    });

    it('keeps the purchase price when the product changes later', async () => {
      const { id } = await createOrder(twoMugs());
      await dataSource.getRepository(Product).update(mug.id, { priceCents: 9900, name: 'New' });

      const response = await request(app.getHttpServer()).get(`/api/orders/${id}`).expect(200);

      expect(response.body).toMatchObject({
        totalCents: 3300,
        items: [{ productName: 'Ceramic mug', unitPriceCents: 1400 }],
      });
    });

    it('returns the same order when a checkout is sent again, even if sold out since', async () => {
      const body = lastBottle();
      const first = await createOrder(body);
      const second = await createOrder(body);

      expect(second).toEqual(first);
      expect(await countOrders()).toBe(1);
      expect(await stockOf(bottle)).toBe(0);
    });

    it.each([
      ['a blank name', { customerName: '   ' }],
      ['a bad email', { customerEmail: 'anna' }],
      ['a blank address', { shippingAddress: '' }],
      ['a bad checkout id', { checkoutId: '1' }],
      ['an empty cart', { items: [] }],
      ['a missing total', { expectedTotalCents: undefined }],
      ['a price sent by the client', { items: [{ productId: 1, quantity: 1, unitPriceCents: 1 }] }],
      ['a status sent by the client', { status: OrderStatus.Paid }],
    ])('refuses %s', async (_case, overrides) => {
      await post('', { ...twoMugs(), ...overrides }).expect(400);
    });
  });

  describe('paying and cancelling', () => {
    it('pays a pending order once', async () => {
      const { id } = await createOrder(twoMugs());

      const paid = await post(`/${id}/pay`).expect(200);
      expect(paid.body).toMatchObject({ status: OrderStatus.Paid });

      const again = await post(`/${id}/pay`).expect(409);
      expect(again.body).toMatchObject({ code: ErrorCode.InvalidOrderStatus });
    });

    it('puts the products back in stock when an order is cancelled', async () => {
      const { id } = await createOrder(twoMugs());

      const cancelled = await post(`/${id}/cancel`).expect(200);

      expect(cancelled.body).toMatchObject({ status: OrderStatus.Cancelled });
      expect(await stockOf(mug)).toBe(3);
    });

    it('restores every product of a cancelled order', async () => {
      const items = [
        { productId: mug.id, quantity: 1 },
        { productId: lamp.id, quantity: 3 },
      ];
      const { id } = await createOrder(buildRequest(items, 13100));

      await post(`/${id}/cancel`).expect(200);

      expect([await stockOf(lamp), await stockOf(mug)]).toEqual([8, 3]);
    });

    it('does not accept a payment for a cancelled order', async () => {
      const { id } = await createOrder(twoMugs());
      await post(`/${id}/cancel`).expect(200);

      const payment = await post(`/${id}/pay`).expect(409);

      expect(payment.body).toMatchObject({ code: ErrorCode.InvalidOrderStatus });
      expect(await statusOf(id)).toBe(OrderStatus.Cancelled);
    });

    it('does not cancel a paid order', async () => {
      const { id } = await createOrder(twoMugs());
      await post(`/${id}/pay`).expect(200);

      await post(`/${id}/cancel`).expect(409);
      expect(await stockOf(mug)).toBe(1);
    });

    it('responds with 404 for an unknown order and 400 for a malformed id', async () => {
      const id = randomUUID();
      await request(app.getHttpServer()).get(`/api/orders/${id}`).expect(404);
      await post(`/${id}/pay`).expect(404);
      await post(`/${id}/cancel`).expect(404);
      await request(app.getHttpServer()).get('/api/orders/1').expect(400);
    });
  });

  describe('payment deadline', () => {
    it('tells until when a pending order can be paid', async () => {
      const { id, createdAt, payBy } = await createOrder(twoMugs());
      expect(Date.parse(payBy!) - Date.parse(createdAt)).toBe(15 * 60_000);

      const paid = await post(`/${id}/pay`).expect(200);
      expect(paid.body).toMatchObject({ payBy: null });
    });

    it('cancels an unpaid order after the deadline and restores its stock', async () => {
      const { id } = await createOrder(twoMugs());
      await age(id, 16);

      // Runs the real scheduled job, so this also proves that it is registered.
      const jobs = [...app.get(SchedulerRegistry).getCronJobs().values()];
      await Promise.all(jobs.map((job) => job.fireOnTick()));

      expect(await statusOf(id)).toBe(OrderStatus.Cancelled);
      expect(await stockOf(mug)).toBe(3);
    });

    it('cancels the other expired orders when one of them fails', async () => {
      const orders = [await createOrder(twoMugs()), await createOrder(lastBottle())];
      await Promise.all(orders.map(({ id }) => age(id, 16)));
      vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
      vi.spyOn(app.get(OrdersService), 'cancel').mockRejectedValueOnce(new Error('lost'));

      await cancelExpired();
      const statuses = await Promise.all(orders.map(({ id }) => statusOf(id)));
      expect(statuses.toSorted()).toEqual([OrderStatus.Cancelled, OrderStatus.Pending]);

      // The next run picks up the one that failed.
      await cancelExpired();
      expect([await stockOf(mug), await stockOf(bottle)]).toEqual([3, 1]);
    });

    it('leaves recent orders and paid orders alone', async () => {
      const recent = await createOrder(lastBottle());
      await age(recent.id, 14);
      const paid = await createOrder(twoMugs());
      await post(`/${paid.id}/pay`).expect(200);
      await age(paid.id, 60);

      await cancelExpired();

      expect(await statusOf(recent.id)).toBe(OrderStatus.Pending);
      expect(await statusOf(paid.id)).toBe(OrderStatus.Paid);
      expect([await stockOf(bottle), await stockOf(mug)]).toEqual([0, 1]);
    });
  });

  describe('at the same time', () => {
    it('sells the last item to only one of many buyers', async () => {
      const responses = await Promise.all(Array.from({ length: 10 }, () => post('', lastBottle())));

      expect(statusCodes(responses)).toEqual([201, ...Array<number>(9).fill(409)]);
      expect(await stockOf(bottle)).toBe(0);
      expect(await countOrders()).toBe(1);
    });

    it('creates one order when the same checkout is sent many times', async () => {
      const body = twoMugs();
      const orders = await Promise.all(Array.from({ length: 5 }, () => createOrder(body)));

      expect(new Set(orders.map(({ id }) => id)).size).toBe(1);
      expect(await stockOf(mug)).toBe(1);
    });

    it('creates one order when one checkout is sent with different carts', async () => {
      const checkoutId = randomUUID();
      const [first, second] = await Promise.all([
        createOrder({ ...twoMugs(), checkoutId }),
        createOrder({ ...lastBottle(), checkoutId }),
      ]);

      expect(first.id).toBe(second.id);
      expect(await countOrders()).toBe(1);
      // Exactly one of the two carts was taken out of stock.
      expect([await stockOf(mug), await stockOf(bottle)]).toEqual(
        first.items[0].productId === mug.id ? [1, 1] : [3, 0],
      );
    });

    it('does not deadlock when carts list the same products in opposite order', async () => {
      const items = [
        { productId: lamp.id, quantity: 1 },
        { productId: mug.id, quantity: 1 },
      ];
      await dataSource.getRepository(Product).update([lamp.id, mug.id], { stock: 10 });

      const responses = await Promise.all(
        Array.from({ length: 10 }, (_, index) =>
          post('', buildRequest(index % 2 ? items : items.toReversed(), 5800)),
        ),
      );

      expect(statusCodes(responses)).toEqual(Array<number>(10).fill(201));
      expect(await stockOf(lamp)).toBe(0);
    });

    it('restores stock only once when an order is cancelled twice', async () => {
      const { id } = await createOrder(twoMugs());

      const responses = await Promise.all([post(`/${id}/cancel`), post(`/${id}/cancel`)]);

      expect(statusCodes(responses)).toEqual([200, 409]);
      expect(await stockOf(mug)).toBe(3);
    });

    it('restores stock only once when two servers cancel the same expired order', async () => {
      const { id } = await createOrder(twoMugs());
      await age(id, 16);

      await Promise.all([cancelExpired(), cancelExpired()]);

      expect(await statusOf(id)).toBe(OrderStatus.Cancelled);
      expect(await stockOf(mug)).toBe(3);
    });

    it('lets only one of a late payment and the deadline win', async () => {
      const { id } = await createOrder(twoMugs());
      await age(id, 16);

      const [payment] = await Promise.all([post(`/${id}/pay`), cancelExpired()]);

      const isPaid = payment.status === 200;
      expect(await statusOf(id)).toBe(isPaid ? OrderStatus.Paid : OrderStatus.Cancelled);
      expect(await stockOf(mug)).toBe(isPaid ? 1 : 3);
    });

    it('lets only one of pay and cancel win', async () => {
      const { id } = await createOrder(twoMugs());

      const [paid, cancelled] = await Promise.all([post(`/${id}/pay`), post(`/${id}/cancel`)]);

      expect(statusCodes([paid, cancelled])).toEqual([200, 409]);
      expect(await stockOf(mug)).toBe(paid.status === 200 ? 1 : 3);
    });
  });
});
