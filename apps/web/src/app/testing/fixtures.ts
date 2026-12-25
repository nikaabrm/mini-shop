import {
  type CartQuoteResponse,
  type OrderResponse,
  OrderStatus,
  type ProductResponse,
} from '@mini-shop/shared';

export const mug: ProductResponse = {
  id: 2,
  slug: 'ceramic-mug',
  name: 'Ceramic mug',
  description: 'Hand-glazed mug, 350 ml.',
  priceCents: 1400,
  stock: 3,
};

export function mugQuote(quantity: number, availableStock = mug.stock): CartQuoteResponse {
  const subtotalCents = mug.priceCents * quantity;
  return {
    lines: [
      {
        productId: mug.id,
        name: mug.name,
        unitPriceCents: mug.priceCents,
        quantity,
        lineTotalCents: subtotalCents,
        availableStock,
      },
    ],
    missingProductIds: [],
    subtotalCents,
    shippingCents: 500,
    totalCents: subtotalCents + 500,
  };
}

export function mugOrder(status = OrderStatus.Pending): OrderResponse {
  return {
    id: '6f1f6c0e-3f0b-4c55-9a3e-0f6f5d1c2b3a',
    status,
    customerName: 'Anna Smith',
    customerEmail: 'anna@example.com',
    shippingAddress: '12 Main Street',
    items: [
      {
        productId: mug.id,
        productName: mug.name,
        unitPriceCents: mug.priceCents,
        quantity: 2,
        lineTotalCents: 2800,
      },
    ],
    subtotalCents: 2800,
    shippingCents: 500,
    totalCents: 3300,
    createdAt: '2026-12-25T10:00:00.000Z',
    payBy: status === OrderStatus.Pending ? '2026-12-25T10:15:00.000Z' : null,
  };
}
