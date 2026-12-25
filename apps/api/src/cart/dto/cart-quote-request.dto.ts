import { type CartQuoteRequest, MAX_CART_LINES } from '@mini-shop/shared';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayNotEmpty, ArrayUnique, IsArray, ValidateNested } from 'class-validator';
import { CartItemDto } from './cart-item.dto.ts';

export class CartQuoteRequestDto implements CartQuoteRequest {
  @ApiProperty({ type: [CartItemDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_CART_LINES)
  @ArrayUnique((item?: CartItemDto) => item?.productId, {
    message: 'each product may appear only once in items',
  })
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items: CartItemDto[];
}
