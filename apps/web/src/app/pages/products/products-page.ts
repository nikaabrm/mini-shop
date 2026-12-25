import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { MAX_LINE_QUANTITY, type ProductResponse } from '@mini-shop/shared';
import { PRODUCTS_URL } from '../../api/api.constants';
import { CartStore } from '../../cart/cart-store';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-products-page',
  imports: [MoneyPipe],
  templateUrl: './products-page.html',
  styleUrl: './products-page.css',
})
export class ProductsPage {
  protected readonly cart = inject(CartStore);
  protected readonly products = httpResource<ProductResponse[]>(() => PRODUCTS_URL);

  protected canAdd({ id, stock }: ProductResponse): boolean {
    return this.cart.quantityOf(id) < Math.min(stock, MAX_LINE_QUANTITY);
  }
}
