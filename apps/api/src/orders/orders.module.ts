import { Module } from '@nestjs/common';
import { ExpiredOrdersTask } from './expired-orders.task.ts';
import { OrdersController } from './orders.controller.ts';
import { OrdersService } from './orders.service.ts';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, ExpiredOrdersTask],
})
export class OrdersModule {}
