import type { CreateOrderRequest } from '@mini-shop/shared';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsInt, IsNotEmpty, IsString, IsUUID, MaxLength, Min } from 'class-validator';
import { CartQuoteRequestDto } from '../../cart/dto/cart-quote-request.dto.js';

const Trim = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value));

export class CreateOrderRequestDto extends CartQuoteRequestDto implements CreateOrderRequest {
  @ApiProperty({ format: 'uuid', description: 'Sending it again returns the same order.' })
  @IsUUID()
  checkoutId: string;

  @ApiProperty({ example: 'Anna Smith' })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  customerName: string;

  @ApiProperty({ example: 'anna@example.com' })
  @Trim()
  @IsEmail()
  @MaxLength(320)
  customerEmail: string;

  @ApiProperty({ example: '12 Main Street' })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  shippingAddress: string;

  @ApiProperty({ example: 3300, description: 'The total the user saw at checkout.' })
  @IsInt()
  @Min(0)
  expectedTotalCents: number;
}
