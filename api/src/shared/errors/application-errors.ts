// Jerarquía de errores esperados de la aplicación. Los adaptadores de entrada
// los traducen a respuestas HTTP sin conocer la tecnología que originó la falla.
// Los adaptadores de salida conservan la causa técnica solo para logs.

export type ErrorDetails = Record<string, unknown>;

export interface ApplicationErrorOptions {
  cause?: unknown;
  details?: ErrorDetails;
}

export interface ErrorResponseBody {
  statusCode: number;
  code: string;
  message: string;
  details?: ErrorDetails;
}

export abstract class ApplicationError extends Error {
  abstract readonly code: string;
  abstract readonly httpStatus: number;

  readonly details?: ErrorDetails;
  expose: boolean;

  protected constructor(message: string, options: ApplicationErrorOptions = {}) {
    super(message);
    this.name = new.target.name;
    this.details = options.details;
    this.expose = true;
    if (options.cause !== undefined) {
      this.cause = options.cause;
    }
    Object.setPrototypeOf(this, new.target.prototype);
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this);
    }
  }

  toResponse(): ErrorResponseBody {
    const body: ErrorResponseBody = {
      statusCode: this.httpStatus,
      code: this.code,
      message: this.expose ? this.message : 'Unexpected application error',
    };
    if (this.details !== undefined) {
      body.details = this.details;
    }
    return body;
  }

  toJSON(): ErrorResponseBody {
    return this.toResponse();
  }
}

/** Error de validación de invariantes del agregado Order. */
export class InvalidOrderError extends ApplicationError {
  readonly code = 'INVALID_ORDER';
  readonly httpStatus = 400;

  constructor(message: string, details?: ErrorDetails, cause?: unknown) {
    super(message, { details, cause });
  }
}

/**
 * Error de validación de entrada genérica (identificadores, parámetros de
 * caso de uso). Se responde como 400 y no expone detalles internos.
 */
export class ValidationError extends ApplicationError {
  readonly code = 'VALIDATION_ERROR';
  readonly httpStatus = 400;

  constructor(message: string, details?: ErrorDetails) {
    super(message, { details });
  }
}

/** La orden solicitada no existe o fue eliminada previamente. */
export class OrderNotFoundError extends ApplicationError {
  readonly code = 'ORDER_NOT_FOUND';
  readonly httpStatus = 404;
  readonly orderId: string;

  constructor(orderId: string) {
    super('Order ' + orderId + ' was not found', { details: { orderId } });
    this.orderId = orderId;
  }
}

/** Intento de crear una orden cuyo identificador ya está reservado. */
export class OrderAlreadyExistsError extends ApplicationError {
  readonly code = 'ORDER_ALREADY_EXISTS';
  readonly httpStatus = 409;
  readonly orderId: string;

  constructor(orderId: string) {
    super('Order ' + orderId + ' already exists', { details: { orderId } });
    this.orderId = orderId;
  }
}

/** La versión enviada por el cliente no coincide con la versión persistida. */
export class OrderVersionConflictError extends ApplicationError {
  readonly code = 'ORDER_VERSION_CONFLICT';
  readonly httpStatus = 409;
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion?: number;

  constructor(orderId: string, expectedVersion: number, currentVersion?: number) {
    const suffix =
      currentVersion === undefined
        ? ''
        : ' (current version is ' + currentVersion + ')';
    super(
      'Order ' +
        orderId +
        ' cannot be updated with expected version ' +
        expectedVersion +
        suffix,
      {
        details: {
          orderId,
          expectedVersion,
          ...(currentVersion === undefined ? {} : { currentVersion }),
        },
      },
    );
    this.orderId = orderId;
    this.expectedVersion = expectedVersion;
    this.currentVersion = currentVersion;
  }
}

/** Criterios de búsqueda o paginación inválidos. */
export class InvalidOrderQueryError extends ApplicationError {
  readonly code = 'INVALID_ORDER_QUERY';
  readonly httpStatus = 400;

  constructor(message: string, details?: ErrorDetails) {
    super(message, { details });
  }
}

/** El cursor recibido no es un cursor opaco emitido por la aplicación. */
export class InvalidCursorError extends ApplicationError {
  readonly code = 'INVALID_CURSOR';
  readonly httpStatus = 400;

  constructor(
    message = 'The pagination cursor is not valid',
    details: ErrorDetails = {},
  ) {
    super(message, { details });
  }
}

/**
 * Falla de infraestructura de persistencia. La causa se conserva para logs,
 * pero nunca se expone al cliente.
 */
export class PersistenceError extends ApplicationError {
  readonly code = 'PERSISTENCE_ERROR';
  readonly httpStatus = 500;
  readonly operation: string;

  constructor(operation: string, cause?: unknown) {
    super('Persistence operation failed: ' + operation, {
      cause,
      details: { operation },
    });
    this.expose = false;
    this.operation = operation;
  }
}

/** Configuración requerida ausente. Se valida al primer uso, no al arrancar. */
export class ConfigurationError extends ApplicationError {
  readonly code = 'CONFIGURATION_ERROR';
  readonly httpStatus = 500;

  constructor(message: string, details?: ErrorDetails) {
    super(message, { details });
    this.expose = false;
  }
}

export function isApplicationError(value: unknown): value is ApplicationError {
  return value instanceof ApplicationError;
}

export function toErrorResponse(error: unknown): ErrorResponseBody {
  if (isApplicationError(error)) {
    return error.toResponse();
  }
  return {
    statusCode: 500,
    code: 'INTERNAL_ERROR',
    message: 'Unexpected application error',
  };
}