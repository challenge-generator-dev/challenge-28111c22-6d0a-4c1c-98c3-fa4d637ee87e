// Caso de uso de eliminación de órdenes. Valida el identificador, delega en el
// puerto de eliminación inyectado y traduce el resultado a un DTO de aplicación.
import { Inject, Injectable } from '@nestjs/common';

import { OrderDeleteRepository } from '../../domain/port/order-delete.repository';
import {
  PersistenceError,
  ValidationError,
} from '../../shared/errors/application-errors';

export interface DeleteOrderResult {
  orderId: string;
  deleted: boolean;
}

export type DeleteOrderUseCaseResult = DeleteOrderResult;
export type DeleteOrderServiceResult = DeleteOrderResult;
export type DeleteOrderOutput = DeleteOrderResult;

export const ORDER_DELETE_REPOSITORY = 'ORDER_DELETE_REPOSITORY';

const MAX_ORDER_ID_LENGTH = 128;

@Injectable()
export class DeleteOrderService {
  constructor(
    @Inject(ORDER_DELETE_REPOSITORY)
    private readonly orderDeleteRepository: OrderDeleteRepository,
  ) {}

  async delete(orderId: string): Promise<DeleteOrderResult> {
    const normalizedOrderId = this.normalizeOrderId(orderId);
    const deleted = await this.invokeDelete(normalizedOrderId);

    return { orderId: normalizedOrderId, deleted };
  }

  async deleteById(orderId: string): Promise<DeleteOrderResult> {
    return this.delete(orderId);
  }

  async deleteOrder(orderId: string): Promise<DeleteOrderResult> {
    return this.delete(orderId);
  }

  async remove(orderId: string): Promise<DeleteOrderResult> {
    return this.delete(orderId);
  }

  private async invokeDelete(orderId: string): Promise<boolean> {
    try {
      const outcome = await this.orderDeleteRepository.delete(orderId);
      return outcome === true;
    } catch (error) {
      throw new PersistenceError('deleteOrder', error);
    }
  }

  private normalizeOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new ValidationError('orderId must be a non-empty string', {
        field: 'orderId',
      });
    }

    const normalizedOrderId = orderId.trim();

    if (normalizedOrderId.length > MAX_ORDER_ID_LENGTH) {
      throw new ValidationError(
        `orderId must not exceed ${MAX_ORDER_ID_LENGTH} characters`,
        { field: 'orderId', maxLength: MAX_ORDER_ID_LENGTH },
      );
    }

    return normalizedOrderId;
  }
}

export default DeleteOrderService;