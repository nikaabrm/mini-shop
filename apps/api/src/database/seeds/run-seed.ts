import dataSource from '../data-source.js';
import { seedProducts } from './seed-products.js';

await dataSource.initialize();
try {
  await seedProducts(dataSource);
  console.log('Products are ready.');
} finally {
  await dataSource.destroy();
}
