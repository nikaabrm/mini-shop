import type { DataSource } from 'typeorm';
import { seedProducts } from '../../src/database/seeds/seed-products.ts';

/** Leaves only the sample products, with their original ids, prices and stock. */
export async function resetDatabase(dataSource: DataSource): Promise<void> {
  await dataSource.query('TRUNCATE order_items, orders, products RESTART IDENTITY');
  await seedProducts(dataSource);
}
