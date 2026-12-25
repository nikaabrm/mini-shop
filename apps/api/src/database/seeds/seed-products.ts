import type { DataSource } from 'typeorm';
import { Product } from '../../products/product.entity.js';
import { productSeeds } from './products.seed.js';

/** Safe to run repeatedly: products that already exist keep their price and stock. */
export async function seedProducts(dataSource: DataSource): Promise<void> {
  await dataSource
    .createQueryBuilder()
    .insert()
    .into(Product)
    .values(productSeeds)
    .orIgnore()
    .execute();
}
