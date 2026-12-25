import { randomUUID } from 'node:crypto';
import { OrderStatus } from '@mini-shop/shared';
import { DataSource } from 'typeorm';
import { getDatabaseOptions } from '../src/config/database.config.js';
import { productSeeds } from '../src/database/seeds/products.seed.js';
import { seedProducts } from '../src/database/seeds/seed-products.js';
import { Order } from '../src/orders/order.entity.js';
import { Product } from '../src/products/product.entity.js';

describe('database', () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    dataSource = await new DataSource(getDatabaseOptions()).initialize();
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE order_items, orders, products RESTART IDENTITY');
    await seedProducts(dataSource);
  });

  afterAll(() => dataSource.destroy());

  function buildOrder(product: Product, checkoutId: string = randomUUID()): Order {
    return dataSource.getRepository(Order).create({
      checkoutId,
      customerName: 'Anna Smith',
      customerEmail: 'anna@example.com',
      shippingAddress: '12 Main Street',
      subtotalCents: 2800,
      shippingCents: 500,
      totalCents: 3300,
      items: [
        {
          productId: product.id,
          productName: product.name,
          unitPriceCents: product.priceCents,
          quantity: 2,
        },
      ],
    });
  }

  it('has migrations that match the entities', async () => {
    const pending = await dataSource.driver.createSchemaBuilder().log();
    expect(pending.upQueries.map(({ query }) => query)).toEqual([]);
  });

  it('keeps existing stock when the seed runs again', async () => {
    const products = dataSource.getRepository(Product);
    await products.update({ slug: 'ceramic-mug' }, { stock: 1 });

    await seedProducts(dataSource);

    expect(await products.count()).toBe(productSeeds.length);
    expect(await products.findOneByOrFail({ slug: 'ceramic-mug' })).toMatchObject({ stock: 1 });
  });

  it('saves an order together with its items', async () => {
    const mug = await dataSource.getRepository(Product).findOneByOrFail({ slug: 'ceramic-mug' });
    const { id } = await dataSource.getRepository(Order).save(buildOrder(mug));

    const saved = await dataSource
      .getRepository(Order)
      .findOneOrFail({ where: { id }, relations: { items: true } });

    expect(saved.status).toBe(OrderStatus.Pending);
    expect(saved.items).toMatchObject([
      { productName: 'Ceramic mug', unitPriceCents: 1400, quantity: 2 },
    ]);
  });

  it('refuses a second order for the same checkout', async () => {
    const mug = await dataSource.getRepository(Product).findOneByOrFail({ slug: 'ceramic-mug' });
    const checkoutId = randomUUID();
    await dataSource.getRepository(Order).save(buildOrder(mug, checkoutId));

    await expect(
      dataSource.getRepository(Order).save(buildOrder(mug, checkoutId)),
    ).rejects.toMatchObject({ driverError: { constraint: 'UQ_orders_checkout_id' } });
  });

  it('refuses negative stock', async () => {
    await expect(
      dataSource.getRepository(Product).update({ slug: 'ceramic-mug' }, { stock: -1 }),
    ).rejects.toMatchObject({ driverError: { constraint: 'CHK_products_stock' } });
  });
});
