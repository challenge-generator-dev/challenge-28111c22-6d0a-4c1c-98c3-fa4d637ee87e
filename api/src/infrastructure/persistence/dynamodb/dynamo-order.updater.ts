// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
  RehydrateOrderInput,
} from '../../../domain/model/order';
import { OrderUpdateRepository } from '../../../domain/port/order-update.repository';
import {
  OrderVersionConflictError,
  PersistenceError,
} from '../../../shared/errors/application-errors';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';

const DEFAULT_TABLE_NAME = 'orders';

@Injectable()
export class DynamoOrderUpdater implements OrderUpdateRepository {
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName = resolveTableName(tableName);
  }

  async update(order: Order, expectedVersion: number): Promise<Order> {
    throw new Error('TODO(reto): update');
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

function isConditionalCheckFailed(error: unknown): boolean {
  if (error instanceof ConditionalCheckFailedException) {
    return true;
  }

  if (error === null || typeof error !== 'object') {
    return false;
  }

  const candidate = error as {
    name?: unknown;
    code?: unknown;
    __type?: unknown;
  };

  return (
    candidate.name === 'ConditionalCheckFailedException' ||
    candidate.code === 'ConditionalCheckFailedException' ||
    (typeof candidate.__type === 'string' &&
      candidate.__type.includes('ConditionalCheckFailedException'))
  );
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