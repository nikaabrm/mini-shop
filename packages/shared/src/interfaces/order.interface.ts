import type { OrderStatus } from '../enums/order-status.enum.ts';
import type { CartItemRequest, CartTotals } from './cart.interface.ts';

export interface CreateOrderRequest {
  /** Generated once per checkout. Sending it again returns the same order. */
  checkoutId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: CartItemRequest[];
  /** The total the user saw. The order is refused if the real total is different. */
  expectedTotalCents: number;
}

export interface OrderItemResponse {
  productId: number;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface OrderResponse extends CartTotals {
  id: string;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: OrderItemResponse[];
  /** ISO 8601 */
  createdAt: string;
  /** ISO 8601. A pending order is cancelled soon after this time; null for any other order. */
  payBy: string | null;
}
