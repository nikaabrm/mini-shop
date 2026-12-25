import { type CartItemRequest, MAX_LINE_QUANTITY } from '@mini-shop/shared';
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

/** The largest value of a PostgreSQL integer column. */
const MAX_ID = 2_147_483_647;

export class CartItemDto implements CartItemRequest {
  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  @Max(MAX_ID)
  productId: number;

  @ApiProperty({ example: 2, minimum: 1, maximum: MAX_LINE_QUANTITY })
  @IsInt()
  @Min(1)
  @Max(MAX_LINE_QUANTITY)
  quantity: number;
}
