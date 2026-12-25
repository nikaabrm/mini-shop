import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CartService } from './cart.service.js';
import { CartQuoteRequestDto } from './dto/cart-quote-request.dto.js';
import { CartQuoteResponseDto } from './dto/cart-quote-response.dto.js';

@ApiTags('cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  /** A POST because the cart is sent in the body, but nothing is created. */
  @Post('quote')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: CartQuoteResponseDto })
  @ApiBadRequestResponse({ description: 'The cart is empty or malformed.' })
  quote(@Body() body: CartQuoteRequestDto): Promise<CartQuoteResponseDto> {
    return this.cartService.quote(body.items);
  }
}
