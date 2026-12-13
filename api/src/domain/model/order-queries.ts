import {
  InvalidCursorError,
  InvalidOrderQueryError,
} from '../../shared/errors/application-errors';
import { Order, OrderPrimitives } from './order';

export interface OrderSearchCriteriaInput {
  customerId: string;
  from?: string;
  to?: string;
}

export interface OrderPageRequestInput {
  limit?: number;
  cursor?: string;
}

export interface OrderPagePrimitives {
  items: OrderPrimitives[];
  nextCursor?: string;
  hasMore: boolean;
}

export const DEFAULT_ORDER_PAGE_LIMIT = 20;
export const MAX_ORDER_PAGE_LIMIT = 100;
const MAX_CURSOR_LENGTH = 4096;

function normalizeCustomerId(customerId: string): string {
  if (typeof customerId !== 'string' || customerId.trim().length === 0) {
    throw new InvalidOrderQueryError('customerId is required', {
      field: 'customerId',
    });
  }
  return customerId.trim();
}

function normalizeDateBoundary(
  value: string | undefined,
  field: string,
): string | undefined {
  if (value === undefined || value === null || value.trim().length === 0) {
    return undefined;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new InvalidOrderQueryError(field + ' must be an ISO 8601 date', {
      field,
      value,
    });
  }
  return parsed.toISOString();
}

function normalizeCursorToken(
  cursor: string | undefined,
): string | undefined {
  if (cursor === undefined || cursor === null) {
    return undefined;
  }
  const normalized = String(cursor).trim();
  if (normalized.length === 0) {
    return undefined;
  }
  if (normalized.length > MAX_CURSOR_LENGTH) {
    throw new InvalidCursorError('The pagination cursor is too long', {
      maxLength: MAX_CURSOR_LENGTH,
    });
  }
  return normalized;
}

/**
 * Criterios de búsqueda por cliente y rango de fechas. Las fechas se
 * normalizan a ISO 8601 UTC para que el adaptador compare claves ordenables.
 */
export class OrderSearchCriteria {
  private constructor(
    public readonly customerId: string,
    public readonly from: string | undefined,
    public readonly to: string | undefined,
  ) {}

  static create(input: OrderSearchCriteriaInput): OrderSearchCriteria {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderQueryError('Search criteria are required');
    }
    const from = normalizeDateBoundary(input.from, 'from');
    const to = normalizeDateBoundary(input.to, 'to');
    if (
      from !== undefined &&
      to !== undefined &&
      new Date(from).getTime() > new Date(to).getTime()
    ) {
      throw new InvalidOrderQueryError(
        'from must be earlier than or equal to to',
        { from, to },
      );
    }
    return new OrderSearchCriteria(
      normalizeCustomerId(input.customerId),
      from,
      to,
    );
  }

  get hasDateRange(): boolean {
    return this.from !== undefined || this.to !== undefined;
  }

  get fromDate(): Date | undefined {
    return this.from === undefined ? undefined : new Date(this.from);
  }

  get toDate(): Date | undefined {
    return this.to === undefined ? undefined : new Date(this.to);
  }

  toPrimitives(): OrderSearchCriteriaInput {
    return {
      customerId: this.customerId,
      from: this.from,
      to: this.to,
    };
  }
}

/**
 * Solicitud de página. El cursor es opaco para el dominio: su contenido solo
 * lo interpreta el adaptador que lo emitió.
 */
export class OrderPageRequest {
  private constructor(
    public readonly limit: number,
    public readonly cursor: string | undefined,
  ) {}

  static create(input: OrderPageRequestInput = {}): OrderPageRequest {
    let limit = DEFAULT_ORDER_PAGE_LIMIT;
    if (input.limit !== undefined && input.limit !== null) {
      if (!Number.isInteger(input.limit)) {
        throw new InvalidOrderQueryError('limit must be an integer', {
          field: 'limit',
          value: input.limit,
        });
      }
      if (input.limit < 1) {
        throw new InvalidOrderQueryError('limit must be greater than zero', {
          field: 'limit',
          value: input.limit,
        });
      }
      limit = Math.min(input.limit, MAX_ORDER_PAGE_LIMIT);
    }
    return new OrderPageRequest(limit, normalizeCursorToken(input.cursor));
  }

  get hasCursor(): boolean {
    return this.cursor !== undefined;
  }
}

/** Resultado paginado de órdenes, sin detalles de LastEvaluatedKey. */
export class OrderPage {
  private constructor(
    public readonly items: Order[],
    public readonly nextCursor: string | undefined,
    public readonly hasMore: boolean,
  ) {}

  static create(items: Order[], nextCursor?: string): OrderPage {
    if (!Array.isArray(items)) {
      throw new InvalidOrderQueryError('Page items must be an array');
    }
    const normalizedCursor = normalizeCursorToken(nextCursor);
    return new OrderPage(
      [...items],
      normalizedCursor,
      normalizedCursor !== undefined,
    );
  }

  static empty(): OrderPage {
    return new OrderPage([], undefined, false);
  }

  get size(): number {
    return this.items.length;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  toPrimitives(): OrderPagePrimitives {
    const page: OrderPagePrimitives = {
      items: this.items.map((item) => item.toPrimitives()),
      hasMore: this.hasMore,
    };
    if (this.nextCursor !== undefined) {
      page.nextCursor = this.nextCursor;
    }
    return page;
  }
}

/**
 * Codifica un cursor opaco y seguro para URL. El adaptador decide qué
 * estructura colocar dentro; el dominio solo garantiza el transporte.
 */
export function encodeOrderCursor(
  payload: Record<string, unknown>,
): string {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new InvalidCursorError('Cursor payload must be an object');
  }
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decodeOrderCursor(
  cursor: string,
): Record<string, unknown> {
  if (typeof cursor !== 'string' || cursor.trim().length === 0) {
    throw new InvalidCursorError();
  }
  const normalized = cursor.trim();
  if (normalized.length > MAX_CURSOR_LENGTH) {
    throw new InvalidCursorError('The pagination cursor is too long');
  }

  const isBase64Url = /^[A-Za-z0-9_-]+$/.test(normalized);
  const isBase64 = /^[A-Za-z0-9+/]+={0,2}$/.test(normalized);
  if (!isBase64Url && !isBase64) {
    throw new InvalidCursorError();
  }

  try {
    const decoded = Buffer.from(normalized, 'base64url').toString('utf8');
    const payload: unknown = JSON.parse(decoded);
    if (
      payload === null ||
      typeof payload !== 'object' ||
      Array.isArray(payload)
    ) {
      throw new InvalidCursorError();
    }
    return payload as Record<string, unknown>;
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      throw error;
    }
    throw new InvalidCursorError('The pagination cursor cannot be decoded', {
      cause: error instanceof Error ? error.message : 'unknown',
    });
  }
}