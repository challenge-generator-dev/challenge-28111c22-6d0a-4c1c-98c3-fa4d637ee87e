// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';
import { Order } from '../../domain/model/order';
import { OrderReaderRepository } from '../../domain/port/order-reader.repository';
import {
  ApplicationError,
  InvalidOrderError,
  OrderNotFoundError,
  PersistenceError,
} from '../../shared/errors/application-errors';

const MAX_ORDER_ID_LENGTH = 160;

@Injectable()
export class OrderReadService {
  constructor(
    @Inject(OrderReaderRepository as unknown as string)
    private readonly orderReader: OrderReaderRepository,
  ) {}

  async getById(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): getById');
  }

  private normalizeOrderId(orderId: string): string {
    throw new Error('TODO(reto): normalizeOrderId');
  }
}