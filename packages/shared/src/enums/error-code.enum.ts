/** Machine-readable reasons for a 409 response, so the UI can react to each one. */
export enum ErrorCode {
  InsufficientStock = 'INSUFFICIENT_STOCK',
  PriceChanged = 'PRICE_CHANGED',
  InvalidOrderStatus = 'INVALID_ORDER_STATUS',
}
