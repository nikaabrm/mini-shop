import {
  type ConflictResponse,
  ErrorCode,
  type OrderStatus,
  type StockShortage,
} from '@mini-shop/shared';
import { ConflictException } from '@nestjs/common';

function conflict(body: ConflictResponse): ConflictException {
  return new ConflictException(body);
}

export function insufficientStock(shortages: StockShortage[]): ConflictException {
  return conflict({
    code: ErrorCode.InsufficientStock,
    message: 'Some products do not have enough stock.',
    shortages,
  });
}

export function priceChanged(): ConflictException {
  return conflict({
    code: ErrorCode.PriceChanged,
    message: 'The total has changed. Review the cart and try again.',
  });
}

export function invalidOrderStatus(current: OrderStatus): ConflictException {
  return conflict({
    code: ErrorCode.InvalidOrderStatus,
    message: `This is not possible for an order that is ${current}.`,
  });
}
