import { type OrderResponse, OrderStatus } from '@mini-shop/shared';
import type { Order } from './order.entity.ts';
import { PAYMENT_WINDOW_MINUTES } from './orders.constants.ts';

export function toOrderResponse(order: Order): OrderResponse {
  return {
    id: order.id,
    status: order.status,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    shippingAddress: order.shippingAddress,
    items: order.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      unitPriceCents: item.unitPriceCents,
      quantity: item.quantity,
      lineTotalCents: item.unitPriceCents * item.quantity,
    })),
    subtotalCents: order.subtotalCents,
    shippingCents: order.shippingCents,
    totalCents: order.totalCents,
    createdAt: order.createdAt.toISOString(),
    payBy: order.status === OrderStatus.Pending ? getPaymentDeadline(order).toISOString() : null,
  };
}

function getPaymentDeadline({ createdAt }: Order): Date {
  return new Date(createdAt.getTime() + PAYMENT_WINDOW_MINUTES * 60_000);
}
