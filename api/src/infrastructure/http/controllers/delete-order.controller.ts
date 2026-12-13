import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Optional,
  Param,
} from '@nestjs/common';
import { DeleteOrderService } from '../../../application/orders/delete-order.service';
import { OrderNotFoundError } from '../../../shared/errors/application-errors';
import { DeleteOrderResponseDto } from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

type Operation = (...args: unknown[]) => unknown;

interface DeleteResultShape {
  deleted?: unknown;
  success?: unknown;
}

interface DeleteResponseMapper {
  toDeleteOrderResponse?(
    orderId: string,
    deleted: boolean,
  ): DeleteOrderResponseDto;
  toDeleteResponse?(
    orderId: string,
    deleted: boolean,
  ): DeleteOrderResponseDto;
}

@Controller('orders')
export class DeleteOrderController {
  constructor(
    private readonly deleteOrderService: DeleteOrderService,
    @Optional() private readonly orderHttpMapper?: OrderHttpMapper,
  ) {}

  @Delete(':orderId')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Param('orderId') orderId: string,
  ): Promise<DeleteOrderResponseDto> {
    try {
      const result = await this.executeDeletion(orderId);
      return this.mapDeleteResponse(orderId, this.resolveDeleted(result));
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        return this.mapDeleteResponse(orderId, false);
      }

      throw error;
    }
  }

  private async executeDeletion(orderId: string): Promise<unknown> {
    const operation = resolveOperation(this.deleteOrderService, [
      'execute',
      'delete',
      'deleteOrder',
      'remove',
    ]);

    if (!operation) {
      throw new Error('DeleteOrderService does not expose a delete operation');
    }

    return operation.call(this.deleteOrderService, orderId);
  }

  private resolveDeleted(result: unknown): boolean {
    if (typeof result === 'boolean') {
      return result;
    }

    if (result === undefined || result === null) {
      return true;
    }

    if (typeof result === 'object') {
      const candidate = result as DeleteResultShape;

      if (typeof candidate.deleted === 'boolean') {
        return candidate.deleted;
      }

      if (typeof candidate.success === 'boolean') {
        return candidate.success;
      }

      return true;
    }

    return Boolean(result);
  }

  private mapDeleteResponse(
    orderId: string,
    deleted: boolean,
  ): DeleteOrderResponseDto {
    const mapper = this.resolveMapper();

    if (mapper) {
      const operation =
        mapper.toDeleteOrderResponse ?? mapper.toDeleteResponse;

      if (typeof operation === 'function') {
        try {
          const response = operation.call(mapper, orderId, deleted);

          if (isDeleteResponse(response)) {
            return response;
          }
        } catch {
          // Se intenta la forma de resultado antes de usar el mapeo local.
        }

        try {
          const resultMapper = operation as unknown as (result: {
            orderId: string;
            deleted: boolean;
          }) => DeleteOrderResponseDto;
          const response = resultMapper.call(mapper, { orderId, deleted });

          if (isDeleteResponse(response)) {
            return response;
          }
        } catch {
          // El mapeo local conserva el contrato HTTP si el mapper no está disponible.
        }
      }
    }

    return { orderId, deleted } as DeleteOrderResponseDto;
  }

  private resolveMapper(): DeleteResponseMapper | undefined {
    const instance = this.orderHttpMapper as unknown as
      | DeleteResponseMapper
      | undefined;

    if (hasDeleteResponseMapper(instance)) {
      return instance;
    }

    const exported = OrderHttpMapper as unknown as DeleteResponseMapper;
    return hasDeleteResponseMapper(exported) ? exported : undefined;
  }
}

function resolveOperation(
  target: object,
  names: string[],
): Operation | undefined {
  const record = target as Record<string, unknown>;

  for (const name of names) {
    const candidate = record[name];

    if (typeof candidate === 'function') {
      return candidate as Operation;
    }
  }

  return undefined;
}

function hasDeleteResponseMapper(
  mapper: DeleteResponseMapper | undefined,
): boolean {
  return (
    mapper !== undefined &&
    mapper !== null &&
    (typeof mapper.toDeleteOrderResponse === 'function' ||
      typeof mapper.toDeleteResponse === 'function')
  );
}

function isDeleteResponse(value: unknown): value is DeleteOrderResponseDto {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.orderId === 'string' &&
    typeof candidate.deleted === 'boolean'
  );
}