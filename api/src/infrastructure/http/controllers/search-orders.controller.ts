import { Controller, Get, Optional, Query } from '@nestjs/common';
import { OrderSearchService } from '../../../application/orders/order-search.service';
import { Order, OrderPrimitives } from '../../../domain/model/order';
import {
  OrderPagePrimitives,
  OrderPageRequest,
  OrderSearchCriteria,
} from '../../../domain/model/order-queries';
import {
  ListOrdersQueryDto,
  OrderPageResponseDto,
  OrderResponseDto,
} from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

type Operation = (...args: unknown[]) => unknown;

interface NormalizedSearchQuery {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

interface PageSnapshot {
  items: unknown[];
  nextCursor?: string;
  hasMore: boolean;
}

interface OrderPageResponseMapper {
  toOrderPageResponse?(page: unknown): OrderPageResponseDto;
  toPageResponse?(page: unknown): OrderPageResponseDto;
}

@Controller('orders')
export class SearchOrdersController {
  constructor(
    private readonly orderSearchService: OrderSearchService,
    @Optional() private readonly orderHttpMapper?: OrderHttpMapper,
  ) {}

  @Get()
  async search(
    @Query() query: ListOrdersQueryDto,
  ): Promise<OrderPageResponseDto> {
    const input = this.normalizeQuery(query);
    const page = await this.executeSearch(input);

    return this.mapPage(page);
  }

  private normalizeQuery(query: ListOrdersQueryDto): NormalizedSearchQuery {
    const raw = (query ?? {}) as unknown as Record<string, unknown>;

    return {
      customerId: typeof raw.customerId === 'string' ? raw.customerId : '',
      from: readOptionalString(raw.from),
      to: readOptionalString(raw.to),
      limit: readLimit(raw.limit),
      cursor: readOptionalString(raw.cursor),
    };
  }

  private async executeSearch(
    input: NormalizedSearchQuery,
  ): Promise<unknown> {
    const operation = resolveOperation(this.orderSearchService, [
      'execute',
      'search',
      'searchOrders',
      'listOrders',
      'list',
      'findByCustomer',
      'searchByCustomer',
    ]);

    if (!operation) {
      throw new Error(
        'OrderSearchService does not expose a search operation',
      );
    }

    if (operation.length >= 3) {
      return operation.call(
        this.orderSearchService,
        input.customerId,
        input.from,
        input.to,
        input.limit,
        input.cursor,
      );
    }

    const criteria = OrderSearchCriteria.create({
      customerId: input.customerId,
      from: input.from,
      to: input.to,
    });
    const pageRequest = OrderPageRequest.create({
      limit: input.limit,
      cursor: input.cursor,
    });
    const executionInput = Object.assign(criteria, {
      limit: input.limit,
      cursor: input.cursor,
    });

    return operation.call(
      this.orderSearchService,
      executionInput,
      pageRequest,
    );
  }

  private mapPage(page: unknown): OrderPageResponseDto {
    const mapper = this.resolveMapper();

    if (mapper) {
      const operation =
        mapper.toOrderPageResponse ?? mapper.toPageResponse;

      if (typeof operation === 'function') {
        try {
          const response = operation.call(mapper, page);

          if (isOrderPageResponse(response)) {
            return response;
          }
        } catch {
          // El mapeo local conserva el contrato HTTP si el mapper no está disponible.
        }
      }
    }

    return toOrderPageResponse(page);
  }

  private resolveMapper(): OrderPageResponseMapper | undefined {
    const instance = this.orderHttpMapper as unknown as
      | OrderPageResponseMapper
      | undefined;

    if (hasOrderPageResponseMapper(instance)) {
      return instance;
    }

    const exported = OrderHttpMapper as unknown as OrderPageResponseMapper;
    return hasOrderPageResponseMapper(exported) ? exported : undefined;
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

function readOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : undefined;
}

function readLimit(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    return Number(value);
  }

  return undefined;
}

function hasOrderPageResponseMapper(
  mapper: OrderPageResponseMapper | undefined,
): boolean {
  return (
    mapper !== undefined &&
    mapper !== null &&
    (typeof mapper.toOrderPageResponse === 'function' ||
      typeof mapper.toPageResponse === 'function')
  );
}

function isOrderPageResponse(
  value: unknown,
): value is OrderPageResponseDto {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as { items?: unknown; hasMore?: unknown };

  return (
    Array.isArray(candidate.items) &&
    typeof candidate.hasMore === 'boolean'
  );
}

function toOrderPageResponse(page: unknown): OrderPageResponseDto {
  const snapshot = readPage(page);
  const response: {
    items: OrderResponseDto[];
    nextCursor?: string;
    hasMore: boolean;
  } = {
    items: snapshot.items.map((item) => toOrderResponse(item)),
    hasMore: snapshot.hasMore,
  };

  if (snapshot.nextCursor !== undefined) {
    response.nextCursor = snapshot.nextCursor;
  }

  return response as unknown as OrderPageResponseDto;
}

function readPage(page: unknown): PageSnapshot {
  if (page !== null && typeof page === 'object') {
    const candidate = page as {
      toPrimitives?: () => OrderPagePrimitives;
      items?: unknown;
      nextCursor?: unknown;
      hasMore?: unknown;
    };

    if (typeof candidate.toPrimitives === 'function') {
      const primitives = candidate.toPrimitives();

      return {
        items: Array.isArray(primitives.items) ? primitives.items : [],
        nextCursor:
          typeof primitives.nextCursor === 'string'
            ? primitives.nextCursor
            : undefined,
        hasMore: primitives.hasMore === true,
      };
    }

    if (Array.isArray(candidate.items)) {
      const nextCursor =
        typeof candidate.nextCursor === 'string'
          ? candidate.nextCursor
          : undefined;

      return {
        items: candidate.items,
        nextCursor,
        hasMore:
          typeof candidate.hasMore === 'boolean'
            ? candidate.hasMore
            : nextCursor !== undefined,
      };
    }
  }

  if (Array.isArray(page)) {
    return { items: page, hasMore: false };
  }

  return { items: [], hasMore: false };
}

function toOrderResponse(value: unknown): OrderResponseDto {
  const primitives = readOrderPrimitives(value);
  const response = {
    orderId: primitives.orderId,
    customerId: primitives.customerId,
    lines: Array.isArray(primitives.lines)
      ? primitives.lines.map((line) => toOrderLineResponse(line))
      : [],
    totalAmount: primitives.totalAmount,
    currency: primitives.currency,
    status: primitives.status,
    version: primitives.version,
    createdAt: primitives.createdAt,
    updatedAt: primitives.updatedAt,
  };

  return response as unknown as OrderResponseDto;
}

function readOrderPrimitives(value: unknown): OrderPrimitives {
  if (value !== null && typeof value === 'object') {
    const candidate = value as {
      toPrimitives?: () => OrderPrimitives;
    };

    if (typeof candidate.toPrimitives === 'function') {
      return candidate.toPrimitives();
    }

    return value as OrderPrimitives;
  }

  throw new Error('Invalid order returned by OrderSearchService');
}

function toOrderLineResponse(line: unknown): {
  productId: string;
  quantity: number;
  unitPrice: number;
} {
  const candidate = (line ?? {}) as Record<string, unknown>;

  return {
    productId:
      typeof candidate.productId === 'string' ? candidate.productId : '',
    quantity:
      typeof candidate.quantity === 'number' ? candidate.quantity : 0,
    unitPrice:
      typeof candidate.unitPrice === 'number' ? candidate.unitPrice : 0,
  };
}