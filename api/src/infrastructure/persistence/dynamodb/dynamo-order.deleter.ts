import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { OrderDeleteRepository } from '../../../domain/port/order-delete.repository';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';
import {
  InvalidOrderError,
  PersistenceError,
} from '../../../shared/errors/application-errors';

@Injectable()
export class DynamoOrderDeleter implements OrderDeleteRepository {
  private static readonly DEFAULT_TABLE_NAME = 'orders';
  private static readonly MAX_ORDER_ID_LENGTH = 128;

  private readonly logger = new Logger(DynamoOrderDeleter.name);
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName = this.resolveTableName(tableName);
  }

  async delete(orderId: string): Promise<boolean> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    try {
      const result = await this.documentClient.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { orderId: normalizedOrderId },
          ReturnValues: 'ALL_OLD',
        }),
      );

      return result.Attributes !== undefined;
    } catch (error) {
      const technicalCause =
        error instanceof Error ? error : new Error(String(error));

      this.logger.error(
        `DeleteItem failed for order "${normalizedOrderId}" in table "${this.tableName}"`,
        technicalCause.stack,
      );

      throw new PersistenceError('deleteOrder', error);
    }
  }

  async deleteById(orderId: string): Promise<boolean> {
    return this.delete(orderId);
  }

  private normalizeOrderId(orderId: unknown): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidOrderError(
        'The order identifier must be a non-empty string',
        { orderId },
      );
    }

    const normalized = orderId.trim();

    if (normalized.length > DynamoOrderDeleter.MAX_ORDER_ID_LENGTH) {
      throw new InvalidOrderError(
        `The order identifier must not exceed ${DynamoOrderDeleter.MAX_ORDER_ID_LENGTH} characters`,
        { orderId, maxLength: DynamoOrderDeleter.MAX_ORDER_ID_LENGTH },
      );
    }

    return normalized;
  }

  private resolveTableName(explicitTableName?: string): string {
    const candidates: Array<string | undefined> = [
      explicitTableName,
      process.env.ORDERS_TABLE_NAME,
      process.env.DYNAMODB_ORDERS_TABLE_NAME,
      process.env.DYNAMODB_TABLE_NAME,
      process.env.TABLE_NAME,
    ];

    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }

    return DynamoOrderDeleter.DEFAULT_TABLE_NAME;
  }
}