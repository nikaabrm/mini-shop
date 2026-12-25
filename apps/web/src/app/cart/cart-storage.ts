import { type CartItemRequest, MAX_LINE_QUANTITY } from '@mini-shop/shared';
import type { CartState } from './cart-state.interface';

export const CART_STORAGE_KEY = 'mini-shop.cart';

export function createCartState(items: CartItemRequest[] = []): CartState {
  return { checkoutId: crypto.randomUUID(), items };
}

/** Anything unreadable in the browser storage becomes an empty cart. */
export function loadCart(): CartState {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null');
    return isCartState(saved) ? saved : createCartState();
  } catch {
    return createCartState();
  }
}

export function saveCart(state: CartState): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked. The cart then lives until the page is closed.
  }
}

function isCartState(value: unknown): value is CartState {
  const state = value as CartState | null;
  return (
    typeof state?.checkoutId === 'string' &&
    Array.isArray(state.items) &&
    state.items.every(
      (item) =>
        Number.isInteger(item?.productId) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= MAX_LINE_QUANTITY,
    )
  );
}
