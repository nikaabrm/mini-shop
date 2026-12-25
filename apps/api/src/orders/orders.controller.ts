import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ConflictResponseDto } from '../common/conflict.dto.js';
import { CreateOrderRequestDto } from './dto/create-order-request.dto.js';
import { OrderResponseDto } from './dto/order-response.dto.js';
import { toOrderResponse } from './order.mapper.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiCreatedResponse({ type: OrderResponseDto })
  @ApiBadRequestResponse({ description: 'The request is malformed.' })
  @ApiConflictResponse({ type: ConflictResponseDto })
  async create(@Body() body: CreateOrderRequestDto): Promise<OrderResponseDto> {
    return toOrderResponse(await this.ordersService.create(body));
  }

  @Get(':id')
  @ApiOkResponse({ type: OrderResponseDto })
  @ApiNotFoundResponse()
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<OrderResponseDto> {
    return toOrderResponse(await this.ordersService.findOne(id));
  }

  /** Simulated: no real payment provider is called. */
  @Post(':id/pay')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: OrderResponseDto })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ type: ConflictResponseDto })
  async pay(@Param('id', ParseUUIDPipe) id: string): Promise<OrderResponseDto> {
    return toOrderResponse(await this.ordersService.pay(id));
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: OrderResponseDto })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ type: ConflictResponseDto })
  async cancel(@Param('id', ParseUUIDPipe) id: string): Promise<OrderResponseDto> {
    return toOrderResponse(await this.ordersService.cancel(id));
  }
}
