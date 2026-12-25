import { Component, computed, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  ErrorCode,
  MAX_ADDRESS_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  type OrderResponse,
} from '@mini-shop/shared';
import { getConflictCode, OrdersApi } from '../../api/orders-api';
import { CartQuote } from '../../cart/cart-quote';
import { CartStore } from '../../cart/cart-store';
import { MoneyPipe } from '../../shared/money.pipe';
import { Totals } from '../../shared/totals';

const NOT_BLANK = /\S/;
const EMAIL = /^\s*[^\s@]+@[^\s@]+\.[^\s@]{2,}\s*$/;

@Component({
  selector: 'app-checkout-page',
  imports: [MoneyPipe, ReactiveFormsModule, RouterLink, Totals],
  providers: [CartQuote],
  templateUrl: './checkout-page.html',
  styleUrl: './checkout-page.css',
})
export class CheckoutPage {
  private readonly router = inject(Router);
  private readonly ordersApi = inject(OrdersApi);
  protected readonly cart = inject(CartStore);
  protected readonly pricing = inject(CartQuote);

  protected readonly form = inject(NonNullableFormBuilder).group({
    customerName: [
      '',
      [Validators.required, Validators.pattern(NOT_BLANK), Validators.maxLength(MAX_NAME_LENGTH)],
    ],
    customerEmail: [
      '',
      [Validators.required, Validators.pattern(EMAIL), Validators.maxLength(MAX_EMAIL_LENGTH)],
    ],
    shippingAddress: [
      '',
      [
        Validators.required,
        Validators.pattern(NOT_BLANK),
        Validators.maxLength(MAX_ADDRESS_LENGTH),
      ],
    ],
  });

  protected readonly isPlacing = signal(false);
  protected readonly problem = signal('');
  protected readonly canSubmit = computed(() => this.pricing.canOrder() && !this.isPlacing());

  constructor() {
    effect(() => {
      if (this.pricing.hasShortage()) {
        this.returnToCart();
      }
    });
  }

  protected isInvalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  protected placeOrder(): void {
    this.form.markAllAsTouched();
    const quote = this.pricing.quote();
    if (this.form.invalid || !this.canSubmit() || !quote) {
      return;
    }

    this.isPlacing.set(true);
    this.problem.set('');
    this.ordersApi
      .create({
        ...this.form.getRawValue(),
        checkoutId: this.cart.checkoutId(),
        items: this.cart.items(),
        expectedTotalCents: quote.totalCents,
      })
      .subscribe({
        next: (order) => void this.showOrder(order),
        error: (error: unknown) => this.handleFailure(error),
      });
  }

  /** The cart page loads the current stock and shows which products are short. */
  private returnToCart(): void {
    void this.router.navigate(['/cart'], { replaceUrl: true });
  }

  private async showOrder({ id }: OrderResponse): Promise<void> {
    // Going back must not reopen a finished checkout.
    await this.router.navigate(['/orders', id], { replaceUrl: true });
    this.cart.clear();
  }

  private handleFailure(error: unknown): void {
    this.isPlacing.set(false);
    switch (getConflictCode(error)) {
      case ErrorCode.InsufficientStock:
        this.returnToCart();
        break;
      case ErrorCode.PriceChanged:
        this.problem.set('The total has changed. Check the new total and order again.');
        this.pricing.reload();
        break;
      default:
        this.problem.set(
          'We could not confirm your order. You can safely try again: it will not be placed twice.',
        );
    }
  }
}
