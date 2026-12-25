import { type ConflictResponse, ErrorCode, type StockShortage } from '@mini-shop/shared';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class StockShortageDto implements StockShortage {
  @ApiProperty({ example: 2 })
  productId: number;

  @ApiProperty({ example: 5 })
  requested: number;

  @ApiProperty({ example: 3 })
  available: number;
}

export class ConflictResponseDto implements ConflictResponse {
  @ApiProperty({ enum: ErrorCode })
  code: ErrorCode;

  @ApiProperty()
  message: string;

  @ApiPropertyOptional({ type: [StockShortageDto] })
  shortages?: StockShortageDto[];
}
