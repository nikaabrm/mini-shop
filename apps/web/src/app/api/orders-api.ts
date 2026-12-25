import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import type {
  ConflictResponse,
  CreateOrderRequest,
  ErrorCode,
  OrderResponse,
} from '@mini-shop/shared';
import type { Observable } from 'rxjs';
import { ORDERS_URL } from './api.constants';

@Service()
export class OrdersApi {
  private readonly http = inject(HttpClient);

  create(request: CreateOrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(ORDERS_URL, request);
  }

  pay(id: string): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${ORDERS_URL}/${id}/pay`, null);
  }

  cancel(id: string): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${ORDERS_URL}/${id}/cancel`, null);
  }
}

/** The reason of a 409 response, or undefined for any other failure. */
export function getConflictCode(error: unknown): ErrorCode | undefined {
  return error instanceof HttpErrorResponse && error.status === 409
    ? (error.error as ConflictResponse | null)?.code
    : undefined;
}
