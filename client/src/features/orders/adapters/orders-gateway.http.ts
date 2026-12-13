import type { HttpClient } from '../../../shared/http/http-client';
import { ApiError } from '../../../shared/http/api-error';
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
import {
  OrderError,
  OrderNotFoundError,
  OrdersGatewayError,
  OrderValidationError,
  OrderVersionConflictError,
} from '../model/order-errors';
import type { OrdersGateway } from '../ports/orders-gateway';
import type {
  CreateOrderRequest,
  DeleteOrderResponse,
  OrderPageResponse,
  OrderResponse,
  UpdateOrderRequest,
} from './order-api.types';

const ORDERS_RESOURCE_PATH = '/orders';
const DEFAULT_API_BASE_URL = 'http://localhost:3000';
const DEFAULT_TIMEOUT_MS = 15000;

type GatewayHttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface GatewayRequest {
  readonly path: string;
  readonly method: GatewayHttpMethod;
  readonly query?: Record<string, string>;
  readonly body?: unknown;
  readonly signal?: AbortSignal;
}

/**
 * Forma estructural mínima que necesita el adaptador. Se detecta en tiempo de
 * ejecución para aprovechar el cliente HTTP compartido cuando está disponible,
 * sin acoplar el adaptador a métodos concretos que puedan no existir.
 */
interface RequestCapableHttpClient {
  request<TResponse>(request: GatewayRequest): Promise<TResponse>;
}

function isRequestCapable(value: unknown): value is RequestCapableHttpClient {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    typeof (value as { request?: unknown }).request === 'function'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readEnvironment(): Record<string, unknown> {
  try {
    const meta = import.meta as ImportMeta & {
      env?: Record<string, unknown>;
    };
    return meta.env ?? {};
  } catch {
    return {};
  }
}

function resolveApiBaseUrl(): string {
  const environment = readEnvironment();
  const configured =
    typeof environment.VITE_API_BASE_URL === 'string'
      ? environment.VITE_API_BASE_URL.trim()
      : '';
  const candidate = configured || DEFAULT_API_BASE_URL;
  const normalized = candidate.replace(/\/+$/, '');

  if (
    /^https?:\/\//i.test(normalized) ||
    normalized.startsWith('/')
  ) {
    return normalized;
  }

  return DEFAULT_API_BASE_URL;
}

function resolveTimeoutMs(): number {
  const environment = readEnvironment();
  const raw = environment.VITE_API_TIMEOUT_MS;
  const parsed =
    typeof raw === 'string' || typeof raw === 'number'
      ? Number(raw)
      : Number.NaN;

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_TIMEOUT_MS;
  }

  return Math.max(1, Math.floor(parsed));
}

function buildRequestUrl(
  path: string,
  query?: Record<string, string>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${resolveApiBaseUrl()}${normalizedPath}`;

  if (!query) {
    return url;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value.trim().length > 0) {
      searchParams.append(key, value);
    }
  }

  const serialized = searchParams.toString();
  return serialized ? `${url}?${serialized}` : url;
}

function looksLikeJson(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }

  const firstCharacter = trimmed.charAt(0);
  return firstCharacter === '{' || firstCharacter === '[';
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }

  const text = await response.text();
  if (!text.trim()) {
    return undefined;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.toLowerCase().includes('json') || looksLikeJson(text)) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  return text;
}

function readErrorMessage(body: unknown): string | undefined {
  if (typeof body === 'string' && body.trim()) {
    return body.trim();
  }

  if (!isRecord(body)) {
    return undefined;
  }

  const candidates = [body.message, body.detail, body.title, body.error];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return undefined;
}

function readErrorCode(body: unknown): string | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  const candidates = [body.code, body.errorCode, body.error];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return undefined;
}

function extractFieldErrors(body: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  if (!isRecord(body)) {
    return fieldErrors;
  }

  const candidates = [body.fieldErrors, body.errors, body.details];

  for (const candidate of candidates) {
    if (isRecord(candidate)) {
      for (const [field, value] of Object.entries(candidate)) {
        if (typeof value === 'string' && value.trim()) {
          fieldErrors[field] = value.trim();
          continue;
        }

        if (Array.isArray(value)) {
          const firstMessage = value.find(
            (item): item is string =>
              typeof item === 'string' && item.trim().length > 0,
          );
          if (firstMessage) {
            fieldErrors[field] = firstMessage.trim();
          }
        }
      }
      continue;
    }

    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        if (!isRecord(item)) {
          continue;
        }

        const rawField = item.field ?? item.path ?? item.name;
        const rawMessage = item.message ?? item.detail ?? item.reason;
        const field =
          typeof rawField === 'string' && rawField.trim()
            ? rawField.trim()
            : undefined;
        const message =
          typeof rawMessage === 'string' && rawMessage.trim()
            ? rawMessage.trim()
            : undefined;

        if (field && message) {
          fieldErrors[field] = message;
        }
      }
    }
  }

  return fieldErrors;
}

function readCurrentVersion(body: unknown): number | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  const nestedOrder = isRecord(body.order) ? body.order : undefined;
  const nestedDetails = isRecord(body.details) ? body.details : undefined;
  const candidates = [
    body.currentVersion,
    body.version,
    nestedOrder?.version,
    nestedDetails?.currentVersion,
    nestedDetails?.version,
  ];

  for (const candidate of candidates) {
    if (
      typeof candidate === 'number' &&
      Number.isFinite(candidate) &&
      candidate >= 0
    ) {
      return candidate;
    }
  }

  return undefined;
}

function toFiniteNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function invalidResponseError(): OrdersGatewayError {
  return new OrdersGatewayError(
    'El servicio de órdenes devolvió una respuesta con un formato inesperado.',
    { code: 'INVALID_RESPONSE', retryable: false },
  );
}

function createTransportError(
  error: unknown,
  method: GatewayHttpMethod,
  url: string,
): OrdersGatewayError {
  if (error instanceof Error && error.name === 'AbortError') {
    return new OrdersGatewayError(
      'La solicitud al servicio de órdenes superó el tiempo de espera. Intenta nuevamente.',
      { code: 'TIMEOUT', retryable: true, cause: error },
    );
  }

  return new OrdersGatewayError(
    `No fue posible comunicarse con el servicio de órdenes (${method} ${url}).`,
    { code: 'NETWORK_ERROR', retryable: true, cause: error },
  );
}

function translateHttpError(
  status: number,
  body: unknown,
  url: string,
  orderId?: string,
): OrderError {
  const message =
    readErrorMessage(body) ??
    `La API respondió con estado ${status} al operar la orden.`;
  const code = readErrorCode(body);
  const apiError = new ApiError(message, {
    status,
    code,
    body,
    url,
  });

  if (status === 400) {
    return new OrderValidationError(message, extractFieldErrors(body));
  }

  if (status === 404) {
    return new OrderNotFoundError(orderId, {
      status,
      code,
      cause: apiError,
    });
  }

  if (status === 409) {
    return new OrderVersionConflictError(message, {
      status,
      code,
      cause: apiError,
      currentVersion: readCurrentVersion(body),
    });
  }

  return new OrdersGatewayError(message, {
    status,
    code,
    cause: apiError,
    retryable: status >= 500,
  });
}

function normalizeGatewayError(
  error: unknown,
  orderId?: string,
): OrderError {
  if (error instanceof OrderError) {
    return error;
  }

  if (error instanceof ApiError) {
    return translateHttpError(
      error.status,
      error.body,
      error.url ?? '',
      orderId,
    );
  }

  const message =
    error instanceof Error && error.message.trim()
      ? error.message.trim()
      : 'No fue posible completar la operación con el servicio de órdenes.';

  return new OrdersGatewayError(message, { cause: error });
}

async function fetchJson<TResponse>(
  request: GatewayRequest,
  orderId?: string,
): Promise<TResponse> {
  const url = buildRequestUrl(request.path, request.query);
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    resolveTimeoutMs(),
  );
  const externalSignal = request.signal;
  const abortFromCaller = () => controller.abort();

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', abortFromCaller, {
        once: true,
      });
    }
  }

  const headers = new Headers({ Accept: 'application/json' });
  let body: string | undefined;

  if (request.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(request.body);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: request.method,
      headers,
      body,
      signal: controller.signal,
    });
  } catch (error) {
    throw createTransportError(error, request.method, url);
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', abortFromCaller);
    }
  }

  const responseBody = await parseResponseBody(response);

  if (!response.ok) {
    throw translateHttpError(
      response.status,
      responseBody,
      url,
      orderId,
    );
  }

  return responseBody as TResponse;
}

function toOrderLineInput(line: OrderLineInput): OrderLineInput {
  return {
    productId: line.productId.trim(),
    quantity: toFiniteNumber(line.quantity),
    unitPrice: toFiniteNumber(line.unitPrice),
  };
}

function toOrderLineResponse(line: OrderLineResponse): OrderLineResponse {
  return {
    productId:
      typeof line.productId === 'string' ? line.productId : '',
    quantity: toFiniteNumber(line.quantity),
    unitPrice: toFiniteNumber(line.unitPrice),
  };
}

function toOrder(response: OrderResponse): Order {
  if (!isRecord(response) || typeof response.orderId !== 'string') {
    throw invalidResponseError();
  }

  const lines = Array.isArray(response.lines)
    ? response.lines.map((line) => toOrderLineResponse(line))
    : [];

  return {
    orderId: response.orderId,
    customerId:
      typeof response.customerId === 'string' ? response.customerId : '',
    lines,
    totalAmount: toFiniteNumber(response.totalAmount),
    currency:
      typeof response.currency === 'string' ? response.currency : '',
    status: typeof response.status === 'string' ? response.status : '',
    version: toFiniteNumber(response.version),
    createdAt:
      typeof response.createdAt === 'string' ? response.createdAt : '',
    updatedAt:
      typeof response.updatedAt === 'string' ? response.updatedAt : '',
  };
}

function toOrderPage(response: OrderPageResponse): OrderPage {
  if (!isRecord(response) || !Array.isArray(response.items)) {
    throw invalidResponseError();
  }

  const page: OrderPage = {
    items: response.items.map((item) => toOrder(item)),
    hasMore: response.hasMore === true,
  };

  if (
    typeof response.nextCursor === 'string' &&
    response.nextCursor.trim()
  ) {
    page.nextCursor = response.nextCursor;
  }

  return page;
}

function toDeleteOrderResult(
  response: DeleteOrderResponse,
  requestedOrderId: string,
): DeleteOrderResult {
  if (!isRecord(response)) {
    throw invalidResponseError();
  }

  return {
    orderId:
      typeof response.orderId === 'string' && response.orderId.trim()
        ? response.orderId
        : requestedOrderId,
    deleted: response.deleted === true,
  };
}

function buildOrdersQuery(
  criteria: OrderSearchCriteria,
): Record<string, string> {
  const query: Record<string, string> = {
    customerId: criteria.customerId.trim(),
  };

  if (criteria.from !== undefined && criteria.from.trim()) {
    query.from = criteria.from.trim();
  }

  if (criteria.to !== undefined && criteria.to.trim()) {
    query.to = criteria.to.trim();
  }

  if (
    criteria.limit !== undefined &&
    Number.isFinite(criteria.limit) &&
    criteria.limit > 0
  ) {
    query.limit = String(Math.floor(criteria.limit));
  }

  if (criteria.cursor !== undefined && criteria.cursor.trim()) {
    query.cursor = criteria.cursor.trim();
  }

  return query;
}

function requireOrderId(orderId: string): string {
  const normalized = orderId.trim();

  if (!normalized) {
    throw new OrderValidationError(
      'Indica el identificador de la orden para continuar.',
      { orderId: 'El identificador de la orden es obligatorio.' },
    );
  }

  return normalized;
}

function requireVersion(version: number): number {
  if (!Number.isInteger(version) || version <= 0) {
    throw new OrderValidationError(
      'La versión de la orden no es válida. Recarga la orden antes de guardar.',
      { version: 'La versión debe ser un entero positivo.' },
    );
  }

  return version;
}

function orderPath(orderId: string): string {
  return `${ORDERS_RESOURCE_PATH}/${encodeURIComponent(orderId)}`;
}

export class HttpOrdersGateway implements OrdersGateway {
  private readonly requestExecutor?: RequestCapableHttpClient;

  constructor(private readonly httpClient: HttpClient) {
    this.requestExecutor = isRequestCapable(httpClient)
      ? httpClient
      : undefined;
  }

  private async executeRequest<TResponse>(
    request: GatewayRequest,
    orderId?: string,
  ): Promise<TResponse> {
    if (this.requestExecutor) {
      return this.requestExecutor.request<TResponse>(request);
    }

    return fetchJson<TResponse>(request, orderId);
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const customerId = input.customerId.trim();

    if (!customerId) {
      throw new OrderValidationError(
        'Indica el cliente de la orden antes de continuar.',
        { customerId: 'El cliente es obligatorio.' },
      );
    }

    const request: CreateOrderRequest = {
      customerId,
      currency: input.currency.trim().toUpperCase(),
      lines: input.lines.map((line) => toOrderLineInput(line)),
    };

    try {
      const response = await this.executeRequest<OrderResponse>({
        path: ORDERS_RESOURCE_PATH,
        method: 'POST',
        body: request,
      });
      return toOrder(response);
    } catch (error) {
      throw normalizeGatewayError(error);
    }
  }

  async listOrders(criteria: OrderSearchCriteria): Promise<OrderPage> {
    const customerId = criteria.customerId.trim();

    if (!customerId) {
      throw new OrderValidationError(
        'Indica el cliente para consultar sus órdenes.',
        { customerId: 'El cliente es obligatorio para consultar órdenes.' },
      );
    }

    try {
      const response = await this.executeRequest<OrderPageResponse>({
        path: ORDERS_RESOURCE_PATH,
        method: 'GET',
        query: buildOrdersQuery(criteria),
      });
      return toOrderPage(response);
    } catch (error) {
      throw normalizeGatewayError(error);
    }
  }

  async getOrder(orderId: string): Promise<Order> {
    const normalizedOrderId = requireOrderId(orderId);

    try {
      const response = await this.executeRequest<OrderResponse>(
        {
          path: orderPath(normalizedOrderId),
          method: 'GET',
        },
        normalizedOrderId,
      );
      return toOrder(response);
    } catch (error) {
      throw normalizeGatewayError(error, normalizedOrderId);
    }
  }

  async updateOrder(
    orderId: string,
    input: UpdateOrderInput,
  ): Promise<Order> {
    const normalizedOrderId = requireOrderId(orderId);
    const request: UpdateOrderRequest = {
      version: requireVersion(input.version),
    };

    if (input.status !== undefined) {
      request.status = input.status;
    }

    if (input.lines !== undefined) {
      request.lines = input.lines.map((line) => toOrderLineInput(line));
    }

    if (input.currency !== undefined) {
      request.currency = input.currency.trim().toUpperCase();
    }

    try {
      const response = await this.executeRequest<OrderResponse>(
        {
          path: orderPath(normalizedOrderId),
          method: 'PUT',
          body: request,
        },
        normalizedOrderId,
      );
      return toOrder(response);
    } catch (error) {
      throw normalizeGatewayError(error, normalizedOrderId);
    }
  }

  async deleteOrder(orderId: string): Promise<DeleteOrderResult> {
    const normalizedOrderId = requireOrderId(orderId);

    try {
      const response = await this.executeRequest<DeleteOrderResponse>(
        {
          path: orderPath(normalizedOrderId),
          method: 'DELETE',
        },
        normalizedOrderId,
      );
      return toDeleteOrderResult(response, normalizedOrderId);
    } catch (error) {
      throw normalizeGatewayError(error, normalizedOrderId);
    }
  }
}

export function createHttpOrdersGateway(
  httpClient: HttpClient,
): OrdersGateway {
  return new HttpOrdersGateway(httpClient);
}

export function createOrdersGateway(
  httpClient: HttpClient,
): OrdersGateway {
  return new HttpOrdersGateway(httpClient);
}

export default HttpOrdersGateway;