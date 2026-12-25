import { Module } from '@nestjs/common';
import { CartModule } from './cart/cart.module.ts';
import { DatabaseModule } from './database/database.module.ts';
import { HealthModule } from './health/health.module.ts';
import { OrdersModule } from './orders/orders.module.ts';
import { ProductsModule } from './products/products.module.ts';

@Module({
  imports: [DatabaseModule, HealthModule, ProductsModule, CartModule, OrdersModule],
})
export class AppModule {}
