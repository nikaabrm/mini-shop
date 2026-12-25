import { httpResource } from '@angular/common/http';
import {
  computed,
  effect,
  inject,
  Injectable,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import type { CartQuoteResponse } from '@mini-shop/shared';
import { CART_QUOTE_URL } from '../api/api.constants';
import { CartStore } from './cart-store';

/**
 * Asks the server for current prices, stock and totals when a page opens or calls reload().
 * Changing a quantity sends nothing: until an order is placed, the cart is only a wish.
 */
@Injectable()
export class CartQuote {
  private readonly cart = inject(CartStore);

  /** The items to price. A copy, so that later cart changes do not send a request. */
  private readonly requestedItems = signal(this.cart.items());

  private readonly resource = httpResource<CartQuoteResponse>(() => {
    const items = this.requestedItems();
    return items.length === 0
      ? undefined
      : { url: CART_QUOTE_URL, method: 'POST', body: { items } };
  });

  /** Keeps the previous quote while a new one is loading, so the page does not flicker. */
  readonly quote = linkedSignal<CartQuoteResponse | undefined, CartQuoteResponse | undefined>({
    source: () => (this.resource.hasValue() ? this.resource.value() : undefined),
    computation: (latest, previous) => latest ?? previous?.value,
  });

  readonly isLoading = this.resource.isLoading;
  readonly hasFailed = computed(() => this.resource.error() !== undefined);

  readonly lines = computed(() =>
    (this.quote()?.lines ?? []).filter((line) => this.cart.quantityOf(line.productId) > 0),
  );
  readonly hasShortage = computed(() =>
    this.lines().some((line) => this.cart.quantityOf(line.productId) > line.availableStock),
  );
  readonly canOrder = computed(
    () =>
      this.resource.hasValue() &&
      !this.isLoading() &&
      !this.hasShortage() &&
      this.lines().length > 0,
  );

  private readonly removedMissing = signal(false);
  /** True once products that no longer exist were dropped from the cart. */
  readonly hasRemovedMissing = this.removedMissing.asReadonly();

  constructor() {
    effect(() => {
      const missing = this.quote()?.missingProductIds ?? [];
      untracked(() => {
        if (missing.some((id) => this.cart.quantityOf(id) > 0)) {
          this.cart.remove(missing);
          this.removedMissing.set(true);
        }
      });
    });
  }

  reload(): void {
    // A new array counts as a change even when the items are the same.
    this.requestedItems.set([...this.cart.items()]);
  }
}
