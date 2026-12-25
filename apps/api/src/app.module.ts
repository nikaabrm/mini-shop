import { Module } from '@nestjs/common';
import { CartModule } from './cart/cart.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [DatabaseModule, HealthModule, ProductsModule, CartModule, OrdersModule],
})
export class AppModule {}
