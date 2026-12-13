import { Injectable, Optional } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  QueryCommand,
  QueryCommandInput,
} from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
} from '../../../domain/model/order';
import {
  OrderPage,
  OrderPageRequest,
  OrderPageRequestInput,
  OrderSearchCriteria,
  OrderSearchCriteriaInput,
} from '../../../domain/model/order-queries';
import { OrderSearchRepository } from '../../../domain/port/order-search.repository';
import {
  InvalidCursorError,
  PersistenceError,
} from '../../../shared/errors/application-errors';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';

const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_CUSTOMER_INDEX_NAME = 'customerId-createdAt-index';
const MAX_CURSOR_LENGTH = 2048;
const CURSOR_PATTERN = /^[A-Za-z0-9+/_-]+={0,2}$/;
const CURSOR_KEY_ATTRIBUTES = ['orderId', 'customerId', 'createdAt'];

@Injectable()
export class DynamoOrderSearchRepository implements OrderSearchRepository {
  private readonly tableName: string;
  private readonly indexName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
    @Optional() indexName?: string,
  ) {
    this.tableName =
      firstNonBlank(
        tableName,
        process.env.ORDERS_TABLE_NAME,
        process.env.DYNAMODB_TABLE_NAME,
      ) ?? DEFAULT_TABLE_NAME;
    this.indexName =
      firstNonBlank(
        indexName,
        process.env.ORDERS_CUSTOMER_INDEX_NAME,
        process.env.ORDERS_GSI_NAME,
        process.env.DYNAMODB_GSI_NAME,
      ) ?? DEFAULT_CUSTOMER_INDEX_NAME;
  }

  async search(
    criteria: OrderSearchCriteria,
    page: OrderPageRequest,
  ): Promise<OrderPage> {
    const normalizedCriteria = this.normalizeCriteria(criteria);
    const normalizedPage = this.normalizePage(page);
    const exclusiveStartKey =
      normalizedPage.cursor === undefined
        ? undefined
        : this.decodeCursor(normalizedPage.cursor, normalizedCriteria);
    const command = this.buildQuery(
      normalizedCriteria,
      normalizedPage.limit,
      exclusiveStartKey,
    );

    try {
      const response = await this.documentClient.send(
        new QueryCommand(command),
      );
      const items = this.mapItems(response.Items);
      const lastEvaluatedKey = response.LastEvaluatedKey as
        | Record<string, unknown>
        | undefined;

      if (lastEvaluatedKey === undefined) {
        return OrderPage.create(items);
      }

      return OrderPage.create(
        items,
        this.encodeCursor(lastEvaluatedKey),
      );
    } catch (error) {
      if (
        error instanceof InvalidCursorError ||
        error instanceof PersistenceError
      ) {
        throw error;
      }

      throw new PersistenceError('searchOrders', error);
    }
  }

  async searchOrders(
    criteria: OrderSearchCriteria,
    page: OrderPageRequest,
  ): Promise<OrderPage> {
    return this.search(criteria, page);
  }

  private normalizeCriteria(
    criteria: OrderSearchCriteria,
  ): OrderSearchCriteria {
    if (criteria instanceof OrderSearchCriteria) {
      return criteria;
    }

    const source = criteria as unknown as OrderSearchCriteriaInput;
    return OrderSearchCriteria.create({
      customerId: source.customerId,
      from: source.from,
      to: source.to,
    });
  }

  private normalizePage(page: OrderPageRequest): OrderPageRequest {
    if (page instanceof OrderPageRequest) {
      return page;
    }

    const source = (page ?? {}) as OrderPageRequestInput;
    return OrderPageRequest.create({
      limit: source.limit,
      cursor: source.cursor,
    });
  }

  private buildQuery(
    criteria: OrderSearchCriteria,
    limit: number,
    exclusiveStartKey: Record<string, unknown> | undefined,
  ): QueryCommandInput {
    const expressionAttributeNames: Record<string, string> = {
      '#customerId': 'customerId',
    };
    const expressionAttributeValues: Record<string, string> = {
      ':customerId': criteria.customerId,
    };
    let keyConditionExpression = '#customerId = :customerId';

    if (criteria.from !== undefined || criteria.to !== undefined) {
      expressionAttributeNames['#createdAt'] = 'createdAt';
    }

    if (criteria.from !== undefined && criteria.to !== undefined) {
      keyConditionExpression +=
        ' AND #createdAt BETWEEN :fromDate AND :toDate';
      expressionAttributeValues[':fromDate'] = criteria.from;
      expressionAttributeValues[':toDate'] = criteria.to;
    } else if (criteria.from !== undefined) {
      keyConditionExpression += ' AND #createdAt >= :fromDate';
      expressionAttributeValues[':fromDate'] = criteria.from;
    } else if (criteria.to !== undefined) {
      keyConditionExpression += ' AND #createdAt <= :toDate';
      expressionAttributeValues[':toDate'] = criteria.to;
    }

    const input: QueryCommandInput = {
      TableName: this.tableName,
      IndexName: this.indexName,
      KeyConditionExpression: keyConditionExpression,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      Limit: limit,
      ScanIndexForward: false,
      ConsistentRead: false,
    };

    if (exclusiveStartKey !== undefined) {
      input.ExclusiveStartKey = exclusiveStartKey;
    }

    return input;
  }

  private encodeCursor(key: Record<string, unknown>): string {
    const serialized = JSON.stringify(key);
    const cursor = Buffer.from(serialized, 'utf8').toString('base64url');

    if (cursor.length === 0 || cursor.length > MAX_CURSOR_LENGTH) {
      throw new PersistenceError(
        'searchOrders',
        new Error('The generated pagination cursor exceeds the allowed size'),
      );
    }

    return cursor;
  }

  private decodeCursor(
    cursor: string,
    criteria: OrderSearchCriteria,
  ): Record<string, unknown> {
    const normalized = typeof cursor === 'string' ? cursor.trim() : '';

    if (
      normalized.length === 0 ||
      normalized.length > MAX_CURSOR_LENGTH ||
      !CURSOR_PATTERN.test(normalized)
    ) {
      throw new InvalidCursorError();
    }

    let parsed: unknown;

    try {
      const json = Buffer.from(normalized, 'base64').toString('utf8');
      parsed = JSON.parse(json);
    } catch {
      throw new InvalidCursorError();
    }

    const decoded = this.asCursorRecord(parsed);
    let keyCandidate: unknown = decoded;

    if (decoded.v === 1 && 'k' in decoded) {
      if (decoded.c !== criteria.customerId) {
        throw new InvalidCursorError(
          'The pagination cursor belongs to a different customer',
        );
      }

      if (
        (decoded.f ?? null) !== (criteria.from ?? null) ||
        (decoded.t ?? null) !== (criteria.to ?? null)
      ) {
        throw new InvalidCursorError(
          'The pagination cursor belongs to a different date range',
        );
      }

      keyCandidate = decoded.k;
    }

    return this.normalizeCursorKey(
      this.asCursorRecord(keyCandidate),
      criteria,
    );
  }

  private asCursorRecord(value: unknown): Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new InvalidCursorError();
    }

    return value as Record<string, unknown>;
  }

  private normalizeCursorKey(
    key: Record<string, unknown>,
    criteria: OrderSearchCriteria,
  ): Record<string, unknown> {
    const keyNames = Object.keys(key);

    if (
      keyNames.length === 0 ||
      keyNames.some(
        (keyName) => !CURSOR_KEY_ATTRIBUTES.includes(keyName),
      )
    ) {
      throw new InvalidCursorError();
    }

    const orderId = key.orderId;

    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidCursorError();
    }

    const normalized: Record<string, string> = {
      orderId: orderId.trim(),
    };

    if (key.customerId !== undefined) {
      if (
        typeof key.customerId !== 'string' ||
        key.customerId !== criteria.customerId
      ) {
        throw new InvalidCursorError(
          'The pagination cursor belongs to a different customer',
        );
      }

      normalized.customerId = key.customerId;
    }

    if (key.createdAt !== undefined) {
      if (
        typeof key.createdAt !== 'string' ||
        key.createdAt.trim().length === 0
      ) {
        throw new InvalidCursorError();
      }

      normalized.createdAt = key.createdAt;
    }

    return normalized;
  }

  private mapItems(items: unknown): Order[] {
    if (items === undefined || items === null) {
      return [];
    }

    if (!Array.isArray(items)) {
      throw new Error('DynamoDB returned an invalid Items collection');
    }

    return items.map((item, index) => this.toOrder(item, index));
  }

  private toOrder(item: unknown, index: number): Order {
    const record = this.asItemRecord(item, `Items[${index}]`);

    return Order.rehydrate({
      orderId: this.readRequiredString(
        record.orderId,
        `Items[${index}].orderId`,
      ),
      customerId: this.readRequiredString(
        record.customerId,
        `Items[${index}].customerId`,
      ),
      lines: this.readLines(record.lines, `Items[${index}].lines`),
      currency: this.readRequiredString(
        record.currency,
        `Items[${index}].currency`,
      ),
      status: this.readRequiredString(
        record.status,
        `Items[${index}].status`,
      ),
      version: this.readVersion(
        record.version,
        `Items[${index}].version`,
      ),
      createdAt: this.readDate(
        record.createdAt,
        `Items[${index}].createdAt`,
      ),
      updatedAt: this.readDate(
        record.updatedAt,
        `Items[${index}].updatedAt`,
      ),
    });
  }

  private asItemRecord(value: unknown, path: string): Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error(`Invalid DynamoDB item at ${path}`);
    }

    return value as Record<string, unknown>;
  }

  private readLines(value: unknown, path: string): OrderLineProps[] {
    if (!Array.isArray(value) || value.length === 0) {
      throw new Error(`Invalid order lines at ${path}`);
    }

    return value.map((entry, index) => {
      const linePath = `${path}[${index}]`;
      const record = this.asItemRecord(entry, linePath);

      return {
        productId: this.readRequiredString(
          record.productId,
          `${linePath}.productId`,
        ),
        quantity: this.readFiniteNumber(
          record.quantity,
          `${linePath}.quantity`,
          true,
        ),
        unitPrice: this.readFiniteNumber(
          record.unitPrice,
          `${linePath}.unitPrice`,
          false,
        ),
      };
    });
  }

  private readRequiredString(value: unknown, path: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new Error(`Invalid string value at ${path}`);
    }

    return value.trim();
  }

  private readFiniteNumber(
    value: unknown,
    path: string,
    strictlyPositive: boolean,
  ): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new Error(`Invalid numeric value at ${path}`);
    }

    if (strictlyPositive ? value <= 0 : value < 0) {
      throw new Error(`Out-of-range numeric value at ${path}`);
    }

    return value;
  }

  private readVersion(value: unknown, path: string): number {
    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < 0
    ) {
      throw new Error(`Invalid order version at ${path}`);
    }

    return value;
  }

  private readDate(value: unknown, path: string): string {
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) {
        throw new Error(`Invalid date value at ${path}`);
      }

      return value.toISOString();
    }

    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = new Date(value);

      if (Number.isNaN(parsed.getTime())) {
        throw new Error(`Invalid date value at ${path}`);
      }

      return parsed.toISOString();
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      const parsed = new Date(value);

      if (Number.isNaN(parsed.getTime())) {
        throw new Error(`Invalid date value at ${path}`);
      }

      return parsed.toISOString();
    }

    throw new Error(`Invalid date value at ${path}`);
  }
}

function firstNonBlank(
  ...values: Array<string | undefined>
): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}