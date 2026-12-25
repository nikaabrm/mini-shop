import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrdersService } from './orders.service.ts';

/** The deadline follows from the stored order, so a restart of the server loses nothing. */
@Injectable()
export class ExpiredOrdersTask {
  constructor(private readonly ordersService: OrdersService) {}

  @Cron(CronExpression.EVERY_MINUTE, { waitForCompletion: true })
  run(): Promise<void> {
    return this.ordersService.cancelExpired();
  }
}
