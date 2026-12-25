import type { CartQuoteLine, CartQuoteResponse } from '@mini-shop/shared';
import { ApiProperty } from '@nestjs/swagger';

export class CartQuoteLineDto implements CartQuoteLine {
  @ApiProperty({ example: 2 })
  productId: number;

  @ApiProperty({ example: 'Ceramic mug' })
  name: string;

  @ApiProperty({ example: 1400 })
  unitPriceCents: number;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiProperty({ example: 2800 })
  lineTotalCents: number;

  @ApiProperty({ example: 3, description: 'Can be lower than the requested quantity.' })
  availableStock: number;
}

export class CartQuoteResponseDto implements CartQuoteResponse {
  @ApiProperty({ type: [CartQuoteLineDto] })
  lines: CartQuoteLineDto[];

  @ApiProperty({ type: [Number], example: [], description: 'Products that no longer exist.' })
  missingProductIds: number[];

  @ApiProperty({ example: 2800 })
  subtotalCents: number;

  @ApiProperty({ example: 500 })
  shippingCents: number;

  @ApiProperty({ example: 3300 })
  totalCents: number;
}
