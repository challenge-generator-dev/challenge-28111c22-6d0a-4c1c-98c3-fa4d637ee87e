/**
 * Contratos HTTP pactados con la API de ordenes.
 *
 * Estos DTO representan exactamente el JSON transportado por la red. No deben
 * reutilizarse como modelos de UI: la conversion vive en order-api.mapper.
 */

export interface OrderLineInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderLineResponse {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateOrderRequest {
  customerId: string;
  lines: OrderLineInput[];
  currency: string;
}

export interface UpdateOrderRequest {
  version: number;
  status?: string;
  lines?: OrderLineInput[];
  currency?: string;
}

export interface ListOrdersQuery {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  lines: OrderLineResponse[];
  totalAmount: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface DeleteOrderResponse {
  orderId: string;
  deleted: boolean;
}

/** Forma generica de error devuelta por la API para 400, 404 y 409. */
export interface OrderApiErrorResponse {
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  errors?: Record<string, string> | ReadonlyArray<unknown>;
  currentVersion?: number;
  orderId?: string;
}