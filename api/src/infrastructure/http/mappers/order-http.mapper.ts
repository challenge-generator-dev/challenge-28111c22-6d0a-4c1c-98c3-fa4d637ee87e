import { Order, OrderLine, OrderStatus } from '../../../domain/model/order';
import {
  CreateOrderCommandInput,
  CreateOrderCommandInput as CreateOrderInput,
  OrderLineInput,
  UpdateOrderCommandInput,
} from '../../../domain/model/order-commands';
import {
  OrderPage,
  OrderPageRequestInput,
  OrderSearchCriteriaInput,
} from '../../../domain/model/order-queries';
import {
  CreateOrderRequestDto,
  DeleteOrderResponseDto,
  ListOrdersQueryDto,
  OrderLineResponseDto,
  OrderPageResponseDto,
  OrderResponseDto,
  UpdateOrderRequestDto,
} from '../dto/order.dto';

/**
 * Centraliza la conversión entre el contrato HTTP y el modelo de dominio.
 * Los controladores delegan aquí el mapeo para no acoplar DTOs con entidades.
 */
export class OrderHttpMapper {
  static toCreateOrderCommandInput(dto: CreateOrderRequestDto): CreateOrderCommandInput {
    return {
      customerId: OrderHttpMapper.normalizeRequiredText(dto.customerId),
      lines: OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency: OrderHttpMapper.normalizeCurrency(dto.currency),
    };
  }

  static toCreateOrderInput(dto: CreateOrderRequestDto, orderId: string): CreateOrderInput {
    return {
      customerId: OrderHttpMapper.normalizeRequiredText(dto.customerId),
      lines: OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency: OrderHttpMapper.normalizeCurrency(dto.currency),
    };
  }

  static toUpdateOrderCommandInput(
    orderId: string,
    dto: UpdateOrderRequestDto,
  ): UpdateOrderCommandInput {
    return {
      orderId: OrderHttpMapper.normalizeRequiredText(orderId),
      version: dto.version,
      status: OrderHttpMapper.normalizeOptionalStatus(dto.status),
      lines: dto.lines === undefined ? undefined : OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency:
        dto.currency === undefined ? undefined : OrderHttpMapper.normalizeCurrency(dto.currency),
    };
  }

  static toOrderChanges(dto: UpdateOrderRequestDto): {
    status?: OrderStatus;
    lines?: OrderLineInput[];
    currency?: string;
    now?: Date;
  } {
    return {
      status: OrderHttpMapper.normalizeOptionalStatus(dto.status),
      lines: dto.lines === undefined ? undefined : OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency:
        dto.currency === undefined ? undefined : OrderHttpMapper.normalizeCurrency(dto.currency),
      now: new Date(),
    };
  }

  static toSearchCriteriaInput(query: ListOrdersQueryDto): OrderSearchCriteriaInput {
    return {
      customerId: OrderHttpMapper.normalizeRequiredText(query.customerId),
      from: OrderHttpMapper.normalizeOptionalText(query.from),
      to: OrderHttpMapper.normalizeOptionalText(query.to),
    };
  }

  static toPageRequestInput(query: ListOrdersQueryDto): OrderPageRequestInput {
    return {
      limit: query.limit,
      cursor: OrderHttpMapper.normalizeOptionalText(query.cursor),
    };
  }

  static toOrderResponse(order: Order): OrderResponseDto {
    const primitives = order.toPrimitives();

    return {
      orderId: primitives.orderId,
      customerId: primitives.customerId,
      lines: primitives.lines.map((line) => OrderHttpMapper.toOrderLineResponse(line)),
      totalAmount: primitives.totalAmount,
      currency: primitives.currency,
      status: primitives.status,
      version: primitives.version,
      createdAt: primitives.createdAt,
      updatedAt: primitives.updatedAt,
    };
  }

  static toOrderPageResponse(page: OrderPage): OrderPageResponseDto {
    return {
      items: page.items.map((order) => OrderHttpMapper.toOrderResponse(order)),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  static toDeleteOrderResponse(orderId: string, deleted: boolean): DeleteOrderResponseDto {
    return { orderId, deleted };
  }

  static toOrderLineResponse(line: OrderLineInput): OrderLineResponseDto {
    return {
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    };
  }

  private static toOrderLineInputs(lines: OrderLineInput[]): OrderLineInput[] {
    if (!Array.isArray(lines)) {
      return [];
    }

    return lines.map((line, index) => ({
      productId: OrderHttpMapper.normalizeLineProductId(line, index),
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    }));
  }

  private static normalizeLineProductId(line: OrderLineInput, index: number): string {
    if (line === null || typeof line !== 'object') {
      throw new TypeError(`Order line at index ${index} must be an object`);
    }

    return OrderHttpMapper.normalizeRequiredText(line.productId);
  }

  private static normalizeOptionalStatus(status: string | undefined): OrderStatus | undefined {
    if (status === undefined || status === null) {
      return undefined;
    }

    const normalized = status.trim().toUpperCase();
    return normalized.length === 0 ? undefined : normalized;
  }

  private static normalizeCurrency(currency: string): string {
    return OrderHttpMapper.normalizeRequiredText(currency).toUpperCase();
  }

  private static normalizeRequiredText(value: string): string {
    return typeof value === 'string' ? value.trim() : value;
  }

  private static normalizeOptionalText(value: string | undefined): string | undefined {
    if (value === undefined || value === null) {
      return undefined;
    }

    const normalized = value.trim();
    return normalized.length === 0 ? undefined : normalized;
  }
}