import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ErrorCode, type OrderResponse, OrderStatus } from '@mini-shop/shared';
import type { Observable } from 'rxjs';
import { ORDERS_URL } from '../../api/api.constants';
import { getConflictCode, OrdersApi } from '../../api/orders-api';
import { MoneyPipe } from '../../shared/money.pipe';
import { Totals } from '../../shared/totals';

const HEADINGS: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: 'Thank you for your order',
  [OrderStatus.Paid]: 'Your order is paid',
  [OrderStatus.Cancelled]: 'Your order is cancelled',
};

@Component({
  selector: 'app-order-page',
  imports: [DatePipe, MoneyPipe, RouterLink, Totals],
  templateUrl: './order-page.html',
  styleUrl: './order-page.css',
})
export class OrderPage {
  /** Comes from the route. */
  readonly id = input.required<string>();

  private readonly ordersApi = inject(OrdersApi);
  protected readonly order = httpResource<OrderResponse>(
    () => `${ORDERS_URL}/${encodeURIComponent(this.id())}`,
  );

  protected readonly headings = HEADINGS;
  protected readonly pending = OrderStatus.Pending;
  protected readonly isNotFound = computed(() => {
    const status = this.order.statusCode();
    return status === 404 || status === 400;
  });
  protected readonly isUpdating = signal(false);
  protected readonly problem = signal('');

  protected pay(): void {
    this.update(this.ordersApi.pay(this.id()));
  }

  protected cancel(): void {
    this.update(this.ordersApi.cancel(this.id()));
  }

  private update(request: Observable<OrderResponse>): void {
    this.isUpdating.set(true);
    this.problem.set('');
    request.subscribe({
      next: (order) => {
        this.order.set(order);
        this.isUpdating.set(false);
      },
      error: (error: unknown) => {
        this.isUpdating.set(false);
        if (getConflictCode(error) === ErrorCode.InvalidOrderStatus) {
          this.problem.set('This order was already updated. Here is its current status.');
          this.order.reload();
        } else {
          this.problem.set('We could not update the order. Please try again.');
        }
      },
    });
  }
}
