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
 * Asks the server to price the cart again whenever the cart changes.
 * Pages provide it themselves, so it only runs while a page needs it.
 */
@Injectable()
export class CartQuote {
  private readonly cart = inject(CartStore);

  private readonly resource = httpResource<CartQuoteResponse>(() =>
    this.cart.isEmpty()
      ? undefined
      : { url: CART_QUOTE_URL, method: 'POST', body: { items: this.cart.items() } },
  );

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
    this.resource.reload();
  }
}
