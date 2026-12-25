import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { type CartQuoteLine, MAX_LINE_QUANTITY } from '@mini-shop/shared';
import { CartQuote } from '../../cart/cart-quote';
import { CartStore } from '../../cart/cart-store';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-cart-page',
  imports: [MoneyPipe, RouterLink],
  providers: [CartQuote],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.css',
})
export class CartPage {
  private readonly router = inject(Router);
  protected readonly cart = inject(CartStore);
  protected readonly pricing = inject(CartQuote);

  /** Only for display. The server calculates the real totals at checkout. */
  protected readonly subtotalCents = computed(() =>
    this.pricing
      .lines()
      .reduce((sum, line) => sum + line.unitPriceCents * this.cart.quantityOf(line.productId), 0),
  );

  protected canAddMore({ productId, availableStock }: CartQuoteLine): boolean {
    return this.cart.quantityOf(productId) < Math.min(availableStock, MAX_LINE_QUANTITY);
  }

  protected goToCheckout(): void {
    void this.router.navigate(['/checkout']);
  }
}
