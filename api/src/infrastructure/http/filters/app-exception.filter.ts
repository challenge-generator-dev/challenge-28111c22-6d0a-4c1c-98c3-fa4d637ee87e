import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  ApplicationError,
  ConfigurationError,
  type ErrorDetails,
  type ErrorResponseBody,
  InvalidCursorError,
  InvalidOrderError,
  InvalidOrderQueryError,
  OrderAlreadyExistsError,
  OrderNotFoundError,
  OrderVersionConflictError,
  PersistenceError,
} from '../../../shared/errors/application-errors';

interface MappedError {
  statusCode: number;
  body: ErrorResponseBody;
  category: string;
}

interface HttpResponseBody extends ErrorResponseBody {
  timestamp: string;
  path: string;
}

@Catch()
export class AppExceptionFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();
    const mapped = this.mapException(exception);
    const path = request.originalUrl || request.url;
    const body: HttpResponseBody = {
      ...mapped.body,
      timestamp: new Date().toISOString(),
      path,
    };

    this.logException(exception, mapped, request.method, path);
    response.status(mapped.statusCode).json(body);
  }

  private mapException(exception: unknown): MappedError {
    if (exception instanceof ApplicationError) {
      return this.mapApplicationError(exception);
    }

    if (exception instanceof HttpException) {
      return this.mapHttpException(exception);
    }

    return this.mapUnexpectedError(exception);
  }

  private mapApplicationError(error: ApplicationError): MappedError {
    const body = error.toResponse();
    const category = this.resolveApplicationCategory(error);

    return {
      statusCode: error.httpStatus,
      body,
      category,
    };
  }

  private resolveApplicationCategory(error: ApplicationError): string {
    if (
      error instanceof InvalidOrderError ||
      error instanceof InvalidOrderQueryError ||
      error instanceof InvalidCursorError
    ) {
      return 'validation';
    }

    if (error instanceof OrderNotFoundError) {
      return 'not_found';
    }

    if (error instanceof OrderAlreadyExistsError) {
      return 'duplicate';
    }

    if (error instanceof OrderVersionConflictError) {
      return 'version_conflict';
    }

    if (error instanceof PersistenceError) {
      return 'persistence';
    }

    if (error instanceof ConfigurationError) {
      return 'configuration';
    }

    return 'application';
  }

  private mapHttpException(exception: HttpException): MappedError {
    const statusCode = exception.getStatus();
    const rawResponse = exception.getResponse();
    const validationErrors = this.extractValidationMessages(rawResponse);

    if (
      statusCode === HttpStatus.BAD_REQUEST &&
      validationErrors.length > 0
    ) {
      return {
        statusCode,
        category: 'validation',
        body: {
          statusCode,
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: { errors: validationErrors },
        },
      };
    }

    const exposeMessage = statusCode < HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exposeMessage
      ? this.extractHttpMessage(rawResponse) ?? exception.message
      : this.defaultMessage(statusCode);

    return {
      statusCode,
      category: statusCode >= 500 ? 'http_server' : 'http_client',
      body: {
        statusCode,
        code: this.httpCode(statusCode),
        message: message || this.defaultMessage(statusCode),
      },
    };
  }

  private mapUnexpectedError(exception: unknown): MappedError {
    const bodyParserStatus = this.readBodyParserStatus(exception);

    if (bodyParserStatus === HttpStatus.BAD_REQUEST) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        category: 'malformed_request',
        body: {
          statusCode: HttpStatus.BAD_REQUEST,
          code: 'MALFORMED_REQUEST',
          message: 'The request payload is malformed',
        },
      };
    }

    if (bodyParserStatus === HttpStatus.PAYLOAD_TOO_LARGE) {
      return {
        statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
        category: 'payload_too_large',
        body: {
          statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
          code: 'PAYLOAD_TOO_LARGE',
          message: 'The request payload exceeds the allowed size',
        },
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      category: 'unexpected',
      body: {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    };
  }

  private extractValidationMessages(rawResponse: unknown): string[] {
    if (rawResponse === null || typeof rawResponse !== 'object') {
      return [];
    }

    const message = (rawResponse as Record<string, unknown>).message;
    if (!Array.isArray(message)) {
      return [];
    }

    return message.filter(
      (entry): entry is string =>
        typeof entry === 'string' && entry.trim().length > 0,
    );
  }

  private extractHttpMessage(rawResponse: unknown): string | undefined {
    if (typeof rawResponse === 'string' && rawResponse.trim().length > 0) {
      return rawResponse;
    }

    if (rawResponse === null || typeof rawResponse !== 'object') {
      return undefined;
    }

    const message = (rawResponse as Record<string, unknown>).message;

    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }

    if (Array.isArray(message)) {
      const messages = message.filter(
        (entry): entry is string =>
          typeof entry === 'string' && entry.trim().length > 0,
      );
      return messages.length > 0 ? messages.join('; ') : undefined;
    }

    return undefined;
  }

  private readBodyParserStatus(exception: unknown): number | undefined {
    if (exception === null || typeof exception !== 'object') {
      return undefined;
    }

    const candidate = exception as {
      status?: unknown;
      statusCode?: unknown;
      type?: unknown;
    };
    const status =
      typeof candidate.status === 'number'
        ? candidate.status
        : typeof candidate.statusCode === 'number'
          ? candidate.statusCode
          : undefined;

    if (status === HttpStatus.BAD_REQUEST && candidate.type === 'entity.parse.failed') {
      return HttpStatus.BAD_REQUEST;
    }

    if (candidate.type === 'entity.too.large') {
      return HttpStatus.PAYLOAD_TOO_LARGE;
    }

    return undefined;
  }

  private httpCode(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.PAYLOAD_TOO_LARGE:
        return 'PAYLOAD_TOO_LARGE';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'UNPROCESSABLE_ENTITY';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'TOO_MANY_REQUESTS';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'SERVICE_UNAVAILABLE';
      default:
        return statusCode >= 500 ? 'INTERNAL_ERROR' : `HTTP_${statusCode}`;
    }
  }

  private defaultMessage(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'The request is invalid';
      case HttpStatus.UNAUTHORIZED:
        return 'Authentication is required';
      case HttpStatus.FORBIDDEN:
        return 'The requested operation is not allowed';
      case HttpStatus.NOT_FOUND:
        return 'The requested resource was not found';
      case HttpStatus.CONFLICT:
        return 'The request conflicts with the current resource state';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'The request could not be processed';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'Too many requests were received';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'The service is temporarily unavailable';
      default:
        return statusCode >= 500
          ? 'An unexpected error occurred'
          : 'The request could not be completed';
    }
  }

  private logException(
    exception: unknown,
    mapped: MappedError,
    method: string,
    path: string,
  ): void {
    const summary = `${method} ${path} -> ${mapped.statusCode} ${mapped.body.code} [${mapped.category}]`;

    if (mapped.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(summary, this.buildTechnicalTrace(exception));
      return;
    }

    this.logger.warn(`${summary}: ${mapped.body.message}`);
  }

  private buildTechnicalTrace(exception: unknown): string | undefined {
    if (!(exception instanceof Error)) {
      return String(exception);
    }

    const cause = exception.cause;

    if (cause instanceof Error) {
      return `${exception.stack ?? exception.message}\nCaused by: ${cause.stack ?? cause.message}`;
    }

    return exception.stack;
  }
}

export { AppExceptionFilter as ApplicationExceptionFilter };
export type { ErrorDetails };