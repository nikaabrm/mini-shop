import { computed, Service, signal } from '@angular/core';
import { type CartItemRequest, MAX_LINE_QUANTITY } from '@mini-shop/shared';
import { createCartState, loadCart, saveCart } from './cart-storage';

/** Knows what is in the cart. Prices and totals come from the server, never from here. */
@Service()
export class CartStore {
  private readonly state = signal(loadCart());

  readonly items = computed(() => this.state().items);
  readonly checkoutId = computed(() => this.state().checkoutId);
  readonly isEmpty = computed(() => this.items().length === 0);
  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  quantityOf(productId: number): number {
    return this.items().find((item) => item.productId === productId)?.quantity ?? 0;
  }

  add(productId: number): void {
    this.setQuantity(productId, this.quantityOf(productId) + 1);
  }

  /** A quantity of zero removes the product. */
  setQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.remove([productId]);
      return;
    }
    const updated = { productId, quantity: Math.min(quantity, MAX_LINE_QUANTITY) };
    const isInCart = this.quantityOf(productId) > 0;
    this.replaceItems(
      isInCart
        ? this.items().map((item) => (item.productId === productId ? updated : item))
        : [...this.items(), updated],
    );
  }

  remove(productIds: number[]): void {
    this.replaceItems(this.items().filter((item) => !productIds.includes(item.productId)));
  }

  clear(): void {
    this.replaceItems([]);
  }

  /** A changed cart is a new checkout, so it also gets a new checkoutId. */
  private replaceItems(items: CartItemRequest[]): void {
    const state = createCartState(items);
    this.state.set(state);
    saveCart(state);
  }
}
