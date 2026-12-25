import { type OrderItemResponse, type OrderResponse, OrderStatus } from '@mini-shop/shared';
import { ApiProperty } from '@nestjs/swagger';

export class OrderItemResponseDto implements OrderItemResponse {
  @ApiProperty({ example: 2 })
  productId: number;

  @ApiProperty({ example: 'Ceramic mug' })
  productName: string;

  @ApiProperty({ example: 1400 })
  unitPriceCents: number;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiProperty({ example: 2800 })
  lineTotalCents: number;
}

export class OrderResponseDto implements OrderResponse {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @ApiProperty({ example: 'Anna Smith' })
  customerName: string;

  @ApiProperty({ example: 'anna@example.com' })
  customerEmail: string;

  @ApiProperty({ example: '12 Main Street' })
  shippingAddress: string;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items: OrderItemResponseDto[];

  @ApiProperty({ example: 2800 })
  subtotalCents: number;

  @ApiProperty({ example: 500 })
  shippingCents: number;

  @ApiProperty({ example: 3300 })
  totalCents: number;

  @ApiProperty({ format: 'date-time' })
  createdAt: string;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  payBy: string | null;
}
