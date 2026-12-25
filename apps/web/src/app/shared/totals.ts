import { Component, input } from '@angular/core';
import type { CartTotals } from '@mini-shop/shared';
import { MoneyPipe } from './money.pipe';

@Component({
  selector: 'app-totals',
  imports: [MoneyPipe],
  template: `
    <dl>
      <div>
        <dt>Subtotal</dt>
        <dd>{{ totals().subtotalCents | money }}</dd>
      </div>
      <div>
        <dt>Shipping</dt>
        <dd>{{ totals().shippingCents === 0 ? 'Free' : (totals().shippingCents | money) }}</dd>
      </div>
      <div class="total">
        <dt>Total</dt>
        <dd>{{ totals().totalCents | money }}</dd>
      </div>
    </dl>
  `,
  styles: `
    dl {
      max-width: 300px;
      margin: 16px 0 16px auto;
    }
    div {
      display: flex;
      justify-content: space-between;
      padding: 3px 0;
    }
    .total {
      margin-top: 6px;
      padding-top: 8px;
      border-top: 2px solid var(--ink);
      font-size: 19px;
      font-weight: 800;
    }
  `,
})
export class Totals {
  readonly totals = input.required<CartTotals>();
}
