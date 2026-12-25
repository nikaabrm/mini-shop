import type { CartItemRequest, CartQuoteLine, CartQuoteResponse } from '@mini-shop/shared';
import { Injectable } from '@nestjs/common';
import { calculateTotals } from '../pricing/calculate-totals.ts';
import { ProductsService } from '../products/products.service.ts';

@Injectable()
export class CartService {
  constructor(private readonly productsService: ProductsService) {}

  /** Prices the cart from the database. It only reads: stock is reserved when ordering. */
  async quote(items: CartItemRequest[]): Promise<CartQuoteResponse> {
    const products = await this.productsService.findByIds(items.map((item) => item.productId));
    const productsById = new Map(products.map((product) => [product.id, product]));

    const lines: CartQuoteLine[] = [];
    const missingProductIds: number[] = [];
    for (const { productId, quantity } of items) {
      const product = productsById.get(productId);
      if (!product) {
        missingProductIds.push(productId);
        continue;
      }
      lines.push({
        productId,
        name: product.name,
        unitPriceCents: product.priceCents,
        quantity,
        lineTotalCents: product.priceCents * quantity,
        availableStock: product.stock,
      });
    }

    return { lines, missingProductIds, ...calculateTotals(lines) };
  }
}
