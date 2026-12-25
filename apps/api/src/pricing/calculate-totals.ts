import {
  type CartTotals,
  FREE_SHIPPING_THRESHOLD_CENTS,
  SHIPPING_FEE_CENTS,
} from '@mini-shop/shared';
import type { PricedLine } from './priced-line.interface.js';

/** The only place where totals are calculated, for both the cart and the order. */
export function calculateTotals(lines: PricedLine[]): CartTotals {
  const subtotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const isFreeShipping = lines.length === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS;
  const shippingCents = isFreeShipping ? 0 : SHIPPING_FEE_CENTS;
  return { subtotalCents, shippingCents, totalCents: subtotalCents + shippingCents };
}
