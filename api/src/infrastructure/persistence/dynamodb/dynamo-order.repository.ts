// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
  OrderPrimitives,
} from '../../../domain/model/order';
import { OrderCreatorRepository } from '../../../domain/port/order-creator.repository';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';
import {
  OrderAlreadyExistsError,
  PersistenceError,
} from '../../../shared/errors/application-errors';

const DEFAULT_TABLE_NAME = 'orders';
const UNIQUENESS_CONDITION = 'attribute_not_exists(orderId)';

interface OrderItem {
  orderId: string;
  customerId: string;
  lines: OrderLineProps[];
  totalAmount: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class DynamoOrderRepository implements OrderCreatorRepository {
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName =
      typeof tableName === 'string' && tableName.trim().length > 0
        ? tableName.trim()
        : resolveTableName();
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async save(order: Order): Promise<void> {
    throw new Error('TODO(reto): save');
  }

  private toItem(order: Order): OrderItem {
    throw new Error('TODO(reto): toItem');
  }
}

function resolveTableName(): string {
  const candidates = [
    process.env.ORDERS_TABLE_NAME,
    process.env.ORDERS_TABLE,
    process.env.DYNAMODB_TABLE_NAME,
    process.env.TABLE_NAME,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return DEFAULT_TABLE_NAME;
}

function readOrderPrimitives(order: Order): OrderPrimitives {
  const source = order as unknown as {
    toPrimitives?: () => OrderPrimitives;
  } & Partial<OrderPrimitives>;

  if (typeof source.toPrimitives === 'function') {
    return source.toPrimitives();
  }

  return {
    orderId: requireString(source.orderId, 'orderId'),
    customerId: requireString(source.customerId, 'customerId'),
    lines: Array.isArray(source.lines) ? source.lines : [],
    totalAmount: requireNumber(source.totalAmount, 'totalAmount'),
    currency: requireString(source.currency, 'currency'),
    status: requireString(source.status, 'status'),
    version: requireNumber(source.version, 'version'),
    createdAt: toIsoString(source.createdAt),
    updatedAt: toIsoString(source.updatedAt),
  };
}

function toOrderLine(line: unknown): OrderLineProps {
  if (line === null || typeof line !== 'object') {
    throw new PersistenceError(
      'mapOrderLine',
      new Error('The order line is not an object'),
    );
  }

  const candidate = line as {
    toPrimitives?: () => OrderLineProps;
    productId?: unknown;
    quantity?: unknown;
    unitPrice?: unknown;
  };

  if (typeof candidate.toPrimitives === 'function') {
    return candidate.toPrimitives();
  }

  return {
    productId: requireString(candidate.productId, 'productId'),
    quantity: requireNumber(candidate.quantity, 'quantity'),
    unitPrice: requireNumber(candidate.unitPrice, 'unitPrice'),
  };
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new PersistenceError(
      'mapOrderItem',
      new Error(`The ${field} is not a valid string`),
    );
  }
  return value;
}

function requireNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new PersistenceError(
      'mapOrderItem',
      new Error(`The ${field} is not a valid number`),
    );
  }
  return value;
}

function toIsoString(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value).toISOString();
  }
  return new Date(0).toISOString();
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (error instanceof ConditionalCheckFailedException) {
    return true;
  }

  if (error !== null && typeof error === 'object') {
    const candidate = error as {
      name?: unknown;
      code?: unknown;
      Code?: unknown;
    };
    return (
      candidate.name === 'ConditionalCheckFailedException' ||
      candidate.code === 'ConditionalCheckFailedException' ||
      candidate.Code === 'ConditionalCheckFailedException'
    );
  }

  return false;
}