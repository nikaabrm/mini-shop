import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module.ts';
import { CartController } from './cart.controller.ts';
import { CartService } from './cart.service.ts';

@Module({
  imports: [ProductsModule],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
