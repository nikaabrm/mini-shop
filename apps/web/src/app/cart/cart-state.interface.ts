import type { CartItemRequest } from '@mini-shop/shared';

export interface CartState {
  /** Identifies this exact cart when ordering, so a retry cannot order it twice. */
  checkoutId: string;
  items: CartItemRequest[];
}
