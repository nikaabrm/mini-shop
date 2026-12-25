import dataSource from '../data-source.ts';
import { seedProducts } from './seed-products.ts';

await dataSource.initialize();
try {
  await seedProducts(dataSource);
  console.log('Products are ready.');
} finally {
  await dataSource.destroy();
}
