import type {
  CreateOrderInput,
  DeleteOrderResult,
  Order,
  OrderLineInput,
  OrderLineResponse,
  OrderPage,
  OrderSearchCriteria,
  UpdateOrderInput,
} from '../model/order';
import type {
  CreateOrderRequest,
  DeleteOrderResponse,
  ListOrdersQuery,
  OrderPageResponse,
  OrderResponse,
  UpdateOrderRequest,
} from './order-api.types';

function normalizeText(value: string): string {
  return value.trim();
}

function normalizeCurrency(value: string): string {
  return value.trim().toUpperCase();
}

function normalizeAmount(value: number): number {
  return Number.isFinite(value) ? Math.round((value + Number.EPSILON) * 100) / 100 : 0;
}

function normalizeQuantity(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function toOrderLineResponse(line: OrderLineInput | OrderLineResponse): OrderLineResponse {
  return {
    productId: normalizeText(line.productId),
    quantity: normalizeQuantity(line.quantity),
    unitPrice: normalizeAmount(line.unitPrice),
  };
}

export function toOrderLineInput(line: OrderLineInput): OrderLineInput {
  return {
    productId: normalizeText(line.productId),
    quantity: normalizeQuantity(line.quantity),
    unitPrice: normalizeAmount(line.unitPrice),
  };
}

export function toCreateOrderRequest(input: CreateOrderInput): CreateOrderRequest {
  return {
    customerId: normalizeText(input.customerId),
    currency: normalizeCurrency(input.currency),
    lines: input.lines.map(toOrderLineInput),
  };
}

export function toUpdateOrderRequest(input: UpdateOrderInput): UpdateOrderRequest {
  const request: UpdateOrderRequest = {
    version: input.version,
  };

  if (input.status !== undefined) {
    request.status = normalizeText(input.status).toUpperCase();
  }
  if (input.currency !== undefined) {
    request.currency = normalizeCurrency(input.currency);
  }
  if (input.lines !== undefined) {
    request.lines = input.lines.map(toOrderLineInput);
  }

  return request;
}

export function toListOrdersQuery(criteria: OrderSearchCriteria): ListOrdersQuery {
  const query: ListOrdersQuery = {
    customerId: normalizeText(criteria.customerId),
  };

  if (criteria.from !== undefined && criteria.from.trim()) {
    query.from = criteria.from;
  }
  if (criteria.to !== undefined && criteria.to.trim()) {
    query.to = criteria.to;
  }
  if (criteria.limit !== undefined && Number.isFinite(criteria.limit)) {
    query.limit = Math.max(1, Math.floor(criteria.limit));
  }
  if (criteria.cursor !== undefined && criteria.cursor.trim()) {
    query.cursor = criteria.cursor;
  }

  return query;
}

export function toOrder(response: OrderResponse): Order {
  return {
    orderId: response.orderId,
    customerId: response.customerId,
    lines: Array.isArray(response.lines)
      ? response.lines.map(toOrderLineResponse)
      : [],
    totalAmount: normalizeAmount(response.totalAmount),
    currency: normalizeCurrency(response.currency),
    status: response.status,
    version: response.version,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt,
  };
}

export function toOrderPage(response: OrderPageResponse): OrderPage {
  const page: OrderPage = {
    items: Array.isArray(response.items) ? response.items.map(toOrder) : [],
    hasMore: Boolean(response.hasMore),
  };

  if (response.nextCursor !== undefined && response.nextCursor !== null) {
    page.nextCursor = response.nextCursor;
  }

  return page;
}

export function toDeleteOrderResult(response: DeleteOrderResponse): DeleteOrderResult {
  return {
    orderId: response.orderId,
    deleted: Boolean(response.deleted),
  };
}