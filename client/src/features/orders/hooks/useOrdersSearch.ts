import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type {
  Order,
  OrderPage,
  OrderSearchCriteria,
} from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';

export const ORDERS_QUERY_ROOT = ['orders'] as const;

/**
 * Normaliza los criterios antes de enviarlos al gateway o usarlos como clave
 * de caché. Así dos búsquedas equivalentes comparten la misma consulta.
 */
export function normalizeOrderSearchCriteria(
  criteria: OrderSearchCriteria,
): OrderSearchCriteria {
  const source = criteria ?? { customerId: '' };
  const normalized: OrderSearchCriteria = {
    customerId:
      typeof source.customerId === 'string' ? source.customerId.trim() : '',
  };

  if (typeof source.from === 'string' && source.from.trim()) {
    normalized.from = source.from.trim();
  }

  if (typeof source.to === 'string' && source.to.trim()) {
    normalized.to = source.to.trim();
  }

  if (
    typeof source.limit === 'number' &&
    Number.isFinite(source.limit) &&
    source.limit > 0
  ) {
    normalized.limit = Math.min(100, Math.max(1, Math.floor(source.limit)));
  }

  if (typeof source.cursor === 'string' && source.cursor.trim()) {
    normalized.cursor = source.cursor.trim();
  }

  return normalized;
}

export const ordersQueryKeys = {
  all: ORDERS_QUERY_ROOT,
  lists: () => [...ORDERS_QUERY_ROOT, 'list'] as const,
  search: (criteria: OrderSearchCriteria) =>
    [
      ...ORDERS_QUERY_ROOT,
      'list',
      normalizeOrderSearchCriteria(criteria),
    ] as const,
  details: () => [...ORDERS_QUERY_ROOT, 'detail'] as const,
  detail: (orderId: string) =>
    [...ORDERS_QUERY_ROOT, 'detail', orderId] as const,
};

export interface UseOrdersSearchOptions {
  readonly gateway: OrdersGateway;
  readonly enabled?: boolean;
  /** Número de reintentos adicionales. Como máximo se permiten cinco. */
  readonly retry?: number | false;
  readonly staleTime?: number;
}

export interface OrdersSearchResult {
  readonly query: ReturnType<typeof useQuery<OrderPage, unknown>>;
  readonly gateway: OrdersGateway;
  readonly criteria: OrderSearchCriteria;
  readonly data: OrderPage | undefined;
  readonly page: OrderPage | undefined;
  readonly orders: Order[];
  readonly error: unknown;
  readonly nextCursor: string | undefined;
  readonly nextPageCriteria: OrderSearchCriteria | null;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
  readonly isEnabled: boolean;
  readonly isLoading: boolean;
  readonly isPending: boolean;
  readonly isFetching: boolean;
  readonly isPlaceholderData: boolean;
  readonly isError: boolean;
  readonly isEmpty: boolean;
  readonly refetch: ReturnType<
    typeof useQuery<OrderPage, unknown>
  >['refetch'];
}

function normalizeRetryLimit(value: number): number {
  if (!Number.isFinite(value)) {
    return 2;
  }

  return Math.min(5, Math.max(0, Math.floor(value)));
}

function readHttpStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const candidate = error as {
    status?: unknown;
    statusCode?: unknown;
    response?: { status?: unknown };
  };

  const values = [
    candidate.status,
    candidate.statusCode,
    candidate.response?.status,
  ];

  for (const value of values) {
    if (
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 100 &&
      value <= 599
    ) {
      return value;
    }
  }

  return undefined;
}

function hasRetryableFlag(error: unknown): boolean | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const retryable = (error as { retryable?: unknown }).retryable;
  return typeof retryable === 'boolean' ? retryable : undefined;
}

/**
 * Los errores de validación, autorización o concurrencia no mejoran al
 * reintentarse. Los fallos de red, timeouts, 429 y errores de servidor sí
 * pueden reintentarse, siempre con un límite explícito.
 */
export function shouldRetryOrdersQuery(
  failureCount: number,
  error: unknown,
  retryLimit: number,
): boolean {
  if (failureCount > retryLimit) {
    return false;
  }

  const retryable = hasRetryableFlag(error);
  if (retryable !== undefined) {
    return retryable;
  }

  const status = readHttpStatus(error);
  if (status === undefined) {
    return true;
  }

  return status === 408 || status === 429 || status >= 500;
}

export function useOrdersSearch(
  criteria: OrderSearchCriteria,
  options: UseOrdersSearchOptions,
): OrdersSearchResult {
  const normalizedCriteria = useMemo(
    () => normalizeOrderSearchCriteria(criteria),
    [
      criteria.customerId,
      criteria.from,
      criteria.to,
      criteria.limit,
      criteria.cursor,
    ],
  );

  const retryLimit =
    options.retry === false
      ? 0
      : normalizeRetryLimit(options.retry ?? 2);

  const isEnabled =
    (options.enabled ?? true) &&
    normalizedCriteria.customerId.length > 0;

  const query = useQuery<OrderPage, unknown>({
    queryKey: ordersQueryKeys.search(normalizedCriteria),
    queryFn: () => options.gateway.listOrders(normalizedCriteria),
    enabled: isEnabled,
    retry: (failureCount, error) =>
      shouldRetryOrdersQuery(failureCount, error, retryLimit),
    staleTime: options.staleTime ?? 15_000,
    placeholderData: keepPreviousData,
  });

  const nextCursor = query.data?.nextCursor;
  const hasNextPage = Boolean(
    query.data?.hasMore &&
      typeof nextCursor === 'string' &&
      nextCursor.length > 0,
  );

  const nextPageCriteria: OrderSearchCriteria | null =
    hasNextPage && nextCursor
      ? { ...normalizedCriteria, cursor: nextCursor }
      : null;

  return {
    query,
    gateway: options.gateway,
    criteria: normalizedCriteria,
    data: query.data,
    page: query.data,
    orders: query.data?.items ?? [],
    error: query.error,
    nextCursor,
    nextPageCriteria,
    hasNextPage,
    hasPreviousPage: Boolean(normalizedCriteria.cursor),
    isEnabled,
    isLoading: query.isLoading,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    isError: query.isError,
    isEmpty: isEnabled && !query.isLoading && (query.data?.items.length ?? 0) === 0,
    refetch: query.refetch,
  };
}

export default useOrdersSearch;