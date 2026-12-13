export interface ApiErrorOptions {
  readonly status: number;
  readonly code?: string;
  readonly body?: unknown;
  readonly url?: string;
  readonly cause?: unknown;
}

/**
 * Error uniforme para respuestas HTTP y fallos de transporte. El estado cero
 * representa un problema ocurrido antes de recibir una respuesta del servidor.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly body: unknown;
  readonly url?: string;
  readonly cause?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = Number.isFinite(options.status) ? options.status : 0;
    this.code = options.code?.trim() || 'API_ERROR';
    this.body = options.body;
    this.url = options.url;
    this.cause = options.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  get isHttpError(): boolean {
    return this.status > 0;
  }

  get isTimeout(): boolean {
    return this.code === 'TIMEOUT';
  }

  get isNetworkError(): boolean {
    return this.code === 'NETWORK_ERROR';
  }

  get isAborted(): boolean {
    return this.code === 'REQUEST_ABORTED';
  }

  hasStatus(status: number): boolean {
    return this.status === status;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      code: this.code,
      body: this.body,
      url: this.url,
    };
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readApiErrorCode(body: unknown): string | undefined {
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

export function readErrorMessage(body: unknown): string | undefined {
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

  if (Array.isArray(body.errors)) {
    const messages = body.errors
      .map((entry) => {
        if (typeof entry === 'string') {
          return entry;
        }
        if (isRecord(entry) && typeof entry.message === 'string') {
          return entry.message;
        }
        return undefined;
      })
      .filter((message): message is string => Boolean(message?.trim()));

    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  return undefined;
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Ocurrió un error inesperado al comunicarse con la API.',
): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error.trim();
  }

  return fallback;
}

export default ApiError;