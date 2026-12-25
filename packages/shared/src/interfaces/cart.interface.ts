/** The client only says what it wants and how many. Prices always come from the server. */
export interface CartItemRequest {
  productId: number;
  quantity: number;
}

export interface CartQuoteRequest {
  items: CartItemRequest[];
}

export interface CartTotals {
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
}

export interface CartQuoteLine {
  productId: number;
  name: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  /** Can be lower than the quantity; the UI then asks the user to adjust the cart. */
  availableStock: number;
}

export interface CartQuoteResponse extends CartTotals {
  lines: CartQuoteLine[];
  /** Products that no longer exist, so the client can drop them from the saved cart. */
  missingProductIds: number[];
}
