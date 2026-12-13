import {
  ApiError,
  isApiError,
  readErrorMessage,
} from '../../../shared/http/api-error';

export type OrderErrorKind =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'VERSION_CONFLICT'
  | 'GATEWAY'
  | 'UNKNOWN';

export type OrderFieldErrors = Readonly<Record<string, string>>;

export interface OrderErrorMetadata {
  readonly cause?: unknown;
  readonly code?: string;
  readonly status?: number;
  readonly fieldErrors?: OrderFieldErrors;
  readonly retryable?: boolean;
}

/**
 * Error base que pueden presentar los componentes sin conocer detalles HTTP.
 */
export class OrderError extends Error {
  readonly kind: OrderErrorKind;
  readonly code: string;
  readonly status?: number;
  readonly fieldErrors: OrderFieldErrors;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(
    message: string,
    kind: OrderErrorKind,
    metadata: OrderErrorMetadata = {},
  ) {
    super(message);
    this.name = new.target.name;
    this.kind = kind;
    this.code = metadata.code ?? 'ORDER_ERROR';
    this.status = metadata.status;
    this.fieldErrors = metadata.fieldErrors ?? {};
    this.retryable = metadata.retryable ?? false;
    this.cause = metadata.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  hasFieldErrors(): boolean {
    return Object.keys(this.fieldErrors).length > 0;
  }
}

export class OrderValidationError extends OrderError {
  constructor(
    message = 'Revisa los datos de la orden antes de continuar.',
    fieldErrors: OrderFieldErrors = {},
    metadata: OrderErrorMetadata = {},
  ) {
    super(message, 'VALIDATION', {
      ...metadata,
      code: metadata.code ?? 'ORDER_VALIDATION_ERROR',
      fieldErrors,
      retryable: false,
    });
  }
}

export class OrderNotFoundError extends OrderError {
  readonly orderId?: string;

  constructor(orderId?: string, metadata: OrderErrorMetadata = {}) {
    const suffix = orderId ? ` (${orderId})` : '';
    super(
      `La orden solicitada${suffix} no existe o ya no está disponible.`,
      'NOT_FOUND',
      {
        ...metadata,
        code: metadata.code ?? 'ORDER_NOT_FOUND',
        retryable: false,
      },
    );
    this.orderId = orderId;
  }
}

export class OrderVersionConflictError extends OrderError {
  readonly currentVersion?: number;

  constructor(
    message = 'La orden fue modificada por otra operación. Recarga los datos antes de reintentar.',
    metadata: OrderErrorMetadata & { readonly currentVersion?: number } = {},
  ) {
    super(message, 'VERSION_CONFLICT', {
      ...metadata,
      code: metadata.code ?? 'ORDER_VERSION_CONFLICT',
      retryable: false,
    });
    this.currentVersion = metadata.currentVersion;
  }
}

export class OrdersGatewayError extends OrderError {
  constructor(
    message = 'No fue posible completar la operación con el servicio de órdenes.',
    metadata: OrderErrorMetadata = {},
  ) {
    super(message, 'GATEWAY', {
      ...metadata,
      code: metadata.code ?? 'ORDERS_GATEWAY_ERROR',
      retryable: metadata.retryable ?? true,
    });
  }
}

export { OrdersGatewayError as OrderGatewayError };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function extractOrderFieldErrors(body: unknown): OrderFieldErrors {
  if (!isRecord(body)) {
    return {};
  }

  const fieldErrors: Record<string, string> = {};
  const candidates = [body.fieldErrors, body.errors];

  for (const candidate of candidates) {
    if (isRecord(candidate)) {
      for (const [field, value] of Object.entries(candidate)) {
        if (typeof value === 'string' && value.trim()) {
          fieldErrors[field] = value.trim();
        } else if (
          Array.isArray(value) &&
          typeof value[0] === 'string' &&
          value[0].trim()
        ) {
          fieldErrors[field] = value[0].trim();
        }
      }
    }

    if (Array.isArray(candidate)) {
      for (const entry of candidate) {
        if (!isRecord(entry) || typeof entry.message !== 'string') {
          continue;
        }

        const field = [entry.field, entry.path, entry.name].find(
          (value): value is string => typeof value === 'string' && Boolean(value),
        );

        if (field) {
          fieldErrors[field] = entry.message;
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

  const candidate = body.currentVersion ?? body.version;
  return typeof candidate === 'number' && Number.isInteger(candidate)
    ? candidate
    : undefined;
}

export function toOrderError(error: unknown, orderId?: string): OrderError {
  if (error instanceof OrderError) {
    return error;
  }

  if (isApiError(error)) {
    const metadata: OrderErrorMetadata = {
      cause: error,
      code: error.code,
      status: error.status,
    };

    if (error.status === 400 || error.status === 422) {
      return new OrderValidationError(
        error.message,
        extractOrderFieldErrors(error.body),
        metadata,
      );
    }

    if (error.status === 404) {
      return new OrderNotFoundError(orderId, metadata);
    }

    if (error.status === 409) {
      return new OrderVersionConflictError(
        readErrorMessage(error.body) ??
          'La versión enviada ya no coincide con la versión almacenada.',
        {
          ...metadata,
          currentVersion: readCurrentVersion(error.body),
        },
      );
    }

    return new OrdersGatewayError(error.message, {
      ...metadata,
      retryable: error.status === 0 || error.status >= 500,
    });
  }

  if (error instanceof Error) {
    return new OrdersGatewayError(error.message, {
      cause: error,
      code: 'UNEXPECTED_GATEWAY_ERROR',
      retryable: true,
    });
  }

  return new OrdersGatewayError(undefined, {
    cause: error,
    code: 'UNKNOWN_GATEWAY_ERROR',
    retryable: true,
  });
}

export function isOrderError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}

export function toOrderErrorMessage(error: unknown, orderId?: string): string {
  return toOrderError(error, orderId).message;
}