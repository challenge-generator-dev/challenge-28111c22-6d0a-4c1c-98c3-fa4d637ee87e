import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { CreateOrderService } from '../../../application/orders/create-order.service';
import { CreateOrderRequestDto, OrderResponseDto } from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

@Controller('orders')
export class CreateOrderController {
  constructor(private readonly createOrderService: CreateOrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() body: CreateOrderRequestDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<OrderResponseDto> {
    const command = OrderHttpMapper.toCreateOrderCommandInput(body);
    const order = await this.createOrderService.execute(command);
    const orderResponse = OrderHttpMapper.toOrderResponse(order);

    response.setHeader('Location', `/orders/${orderResponse.orderId}`);

    return orderResponse;
  }
}