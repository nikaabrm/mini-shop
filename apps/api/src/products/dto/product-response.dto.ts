import type { ProductResponse } from '@mini-shop/shared';
import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto implements ProductResponse {
  @ApiProperty({ example: 2 })
  id: number;

  @ApiProperty({ example: 'ceramic-mug' })
  slug: string;

  @ApiProperty({ example: 'Ceramic mug' })
  name: string;

  @ApiProperty({ example: 'Hand-glazed mug, 350 ml.' })
  description: string;

  @ApiProperty({ example: 1400 })
  priceCents: number;

  @ApiProperty({ example: 3 })
  stock: number;
}
