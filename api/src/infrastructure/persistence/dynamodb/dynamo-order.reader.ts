// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
  RehydrateOrderInput,
} from '../../../domain/model/order';
import { OrderReaderRepository } from '../../../domain/port/order-reader.repository';
import { PersistenceError } from '../../../shared/errors/application-errors';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';

const DEFAULT_TABLE_NAME = 'orders';

@Injectable()
export class DynamoOrderReader implements OrderReaderRepository {
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName = resolveTableName(tableName);
  }

  async getById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): getById');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }
}

function resolveTableName(explicitTableName?: string): string {
  const candidates = [
    explicitTableName,
    process.env.ORDERS_TABLE_NAME,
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

function normalizeOrderId(orderId: string): string {
  if (typeof orderId !== 'string' || orderId.trim().length === 0) {
    throw new PersistenceError(
      'GetItem',
      new Error('The orderId used to read an order must be a non-empty string'),
    );
  }
  return orderId.trim();
}

function mapItemToOrder(
  item: Record<string, unknown>,
  fallbackOrderId: string,
): Order {
  const input: RehydrateOrderInput = {
    orderId: readOptionalString(item.orderId) ?? fallbackOrderId,
    customerId: readRequiredString(item.customerId, 'customerId'),
    lines: readLines(item.lines),
    currency: readRequiredString(item.currency, 'currency'),
    status: readRequiredString(item.status, 'status'),
    version: readVersion(item.version),
    createdAt: readDate(item.createdAt, 'createdAt'),
    updatedAt: readDate(item.updatedAt, 'updatedAt'),
  };

  return Order.rehydrate(input);
}

function readLines(value: unknown): OrderLineProps[] {
  if (!Array.isArray(value)) {
    throw new Error('Invalid DynamoDB item: lines must be a list');
  }

  return value.map((entry, index) => {
    if (entry === null || typeof entry !== 'object') {
      throw new Error(`Invalid DynamoDB item: lines[${index}] must be an object`);
    }

    const line = entry as Record<string, unknown>;
    return {
      productId: readRequiredString(line.productId, `lines[${index}].productId`),
      quantity: readRequiredNumber(line.quantity, `lines[${index}].quantity`),
      unitPrice: readRequiredNumber(line.unitPrice, `lines[${index}].unitPrice`),
    };
  });
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readRequiredString(value: unknown, field: string): string {
  const normalized = readOptionalString(value);
  if (normalized === undefined) {
    throw new Error(`Invalid DynamoDB item: ${field} must be a non-empty string`);
  }
  return normalized;
}

function readRequiredNumber(value: unknown, field: string): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    throw new Error(`Invalid DynamoDB item: ${field} must be a finite number`);
  }
  return numeric;
}

function readVersion(value: unknown): number {
  const version = readRequiredNumber(value, 'version');
  if (!Number.isInteger(version) || version < 0) {
    throw new Error('Invalid DynamoDB item: version must be a non-negative integer');
  }
  return version;
}

function readDate(value: unknown, field: string): Date | string {
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value);
  }
  throw new Error(`Invalid DynamoDB item: ${field} must be an ISO date`);
}