import type { ErrorCode } from '../enums/error-code.enum.ts';

export interface StockShortage {
  productId: number;
  requested: number;
  available: number;
}

/** The body of every 409 response. */
export interface ConflictResponse {
  code: ErrorCode;
  message: string;
  /** Only sent with INSUFFICIENT_STOCK. */
  shortages?: StockShortage[];
}
