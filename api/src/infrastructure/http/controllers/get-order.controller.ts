import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { OrderReadService } from '../../../application/orders/order-read.service';
import { OrderResponseDto } from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

// Adaptador HTTP de lectura de una orden. La consulta la resuelve el caso de
// uso de lectura; este controlador solo traduce la petición y la respuesta.
@Controller('orders')
export class GetOrderController {
  constructor(private readonly orderReadService: OrderReadService) {}

  @Get(':orderId')
  @HttpCode(HttpStatus.OK)
  async findOrder(@Param('orderId') orderId: string): Promise<OrderResponseDto> {
    const order = await this.orderReadService.getById(orderId);

    return OrderHttpMapper.toOrderResponse(order);
  }
}