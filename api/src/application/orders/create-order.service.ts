// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';
import {
  CreateOrderInput,
  Order,
  OrderLineProps,
} from '../../domain/model/order';
import { IdGenerator } from '../../domain/port/id-generator';
import { OrderCreatorRepository } from '../../domain/port/order-creator.repository';
import {
  ApplicationError,
  InvalidOrderError,
} from '../../shared/errors/application-errors';

const MAX_ORDER_ID_LENGTH = 160;
const MAX_CUSTOMER_ID_LENGTH = 120;
const MAX_PRODUCT_ID_LENGTH = 120;
const MAX_ORDER_LINES = 100;
const MAX_QUANTITY = 1_000_000;
const MAX_UNIT_PRICE = 1_000_000_000;
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
const INITIAL_STATUS = 'pending';
const ID_GENERATOR_METHODS = [
  'generate',
  'generateId',
  'next',
  'nextId',
  'newId',
  'uuid',
] as const;

export type CreateOrderUseCaseInput = Omit<
  CreateOrderInput,
  'orderId' | 'status'
> & {
  orderId?: string;
  totalAmount?: number;
};

interface NormalizedOrderCommand {
  customerId: string;
  lines: OrderLineProps[];
  currency: string;
}

@Injectable()
export class CreateOrderService {
  constructor(
    @Inject(OrderCreatorRepository as unknown as string)
    private readonly orderCreator: OrderCreatorRepository,
    @Inject(IdGenerator as unknown as string)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: CreateOrderUseCaseInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private normalize(input: CreateOrderUseCaseInput): NormalizedOrderCommand {
    throw new Error('TODO(reto): normalize');
  }

  private normalizeCustomerId(value: unknown): string {
    throw new Error('TODO(reto): normalizeCustomerId');
  }

  private normalizeLines(value: unknown): OrderLineProps[] {
    throw new Error('TODO(reto): normalizeLines');
  }

  private normalizeLine(line: unknown, index: number): OrderLineProps {
    throw new Error('TODO(reto): normalizeLine');
  }

  private normalizeCurrency(value: unknown): string {
    throw new Error('TODO(reto): normalizeCurrency');
  }

  private calculateTotal(lines: OrderLineProps[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private assertDeclaredTotal(
    declaredTotal: number | undefined,
    calculatedTotal: number,
  ): void {
    throw new Error('TODO(reto): assertDeclaredTotal');
  }

  private resolveOrderId(providedOrderId: string | undefined): string {
    throw new Error('TODO(reto): resolveOrderId');
  }

  private generateId(): string {
    throw new Error('TODO(reto): generateId');
  }

  private readGeneratedId(value: unknown): string {
    throw new Error('TODO(reto): readGeneratedId');
  }

  private buildOrder(
    orderId: string,
    command: NormalizedOrderCommand,
    now: Date | undefined,
  ): Order {
    throw new Error('TODO(reto): buildOrder');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }
}