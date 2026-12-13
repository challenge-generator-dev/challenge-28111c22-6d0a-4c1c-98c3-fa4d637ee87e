import {
  ApiError,
  isApiError,
  readApiErrorCode,
  readErrorMessage,
} from './api-error';
import { buildApiUrl, runtimeConfig } from '../config/runtime-config';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type QueryParameter = string | number | boolean;
export type QueryParameterValue =
  | QueryParameter
  | readonly QueryParameter[]
  | null
  | undefined;
export type QueryParameters = Record<string, QueryParameterValue>;

export interface HttpRequestOptions {
  readonly query?: QueryParameters;
  readonly headers?: HeadersInit;
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
}

export interface HttpRequest<TBody = unknown> extends HttpRequestOptions {
  readonly path: string;
  readonly method?: HttpMethod;
  readonly body?: TBody;
}

export type FetchImplementation = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

export interface HttpClientConfig {
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly fetchImplementation?: FetchImplementation;
  readonly defaultHeaders?: HeadersInit;
}

function appendQueryValue(
  searchParams: URLSearchParams,
  key: string,
  value: QueryParameter | null | undefined,
): void {
  if (value === null || value === undefined) {
    return;
  }

  if (typeof value === 'number' && !Number.isFinite(value)) {
    return;
  }

  const serialized = String(value);
  if (serialized.length > 0) {
    searchParams.append(key, serialized);
  }
}

export function serializeQueryParameters(query?: QueryParameters): string {
  if (!query) {
    return '';
  }

  const searchParams = new URLSearchParams();

  for (const [key, rawValue] of Object.entries(query)) {
    if (Array.isArray(rawValue)) {
      for (const item of rawValue) {
        appendQueryValue(searchParams, key, item);
      }
      continue;
    }

    appendQueryValue(
      searchParams,
      key,
      rawValue as QueryParameter | null | undefined,
    );
  }

  return searchParams.toString();
}

function resolveTimeout(value: number | undefined, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.max(1, Math.floor(value));
  }

  return fallback;
}

function relayAbortSignal(
  signal: AbortSignal | undefined,
  controller: AbortController,
): () => void {
  if (!signal) {
    return () => undefined;
  }

  if (signal.aborted) {
    controller.abort();
    return () => undefined;
  }

  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });

  return () => signal.removeEventListener('abort', abort);
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

function looksLikeJson(text: string): boolean {
  const firstCharacter = text.trimStart().charAt(0);
  return firstCharacter === '{' || firstCharacter === '[';
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (
    response.status === 204 ||
    response.status === 205 ||
    response.headers.get('content-length') === '0'
  ) {
    return undefined;
  }

  const text = await response.text();
  if (!text) {
    return undefined;
  }

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (contentType.includes('json') || looksLikeJson(text)) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  return text;
}

function createResponseError(
  response: Response,
  body: unknown,
  url: string,
): ApiError {
  const statusText = response.statusText ? ` ${response.statusText}` : '';
  const message =
    readErrorMessage(body) ??
    `La API respondió con estado ${response.status}${statusText}.`;

  return new ApiError(message, {
    status: response.status,
    code: readApiErrorCode(body) ?? `HTTP_${response.status}`,
    body,
    url,
  });
}

/**
 * Cliente fetch sin dependencias externas. Centraliza JSON, query strings,
 * cancelación, timeout y la conversión de fallos a ApiError.
 */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImplementation: FetchImplementation;
  private readonly defaultHeaders: HeadersInit | undefined;

  constructor(config: HttpClientConfig = {}) {
    this.baseUrl = config.baseUrl ?? runtimeConfig.apiBaseUrl;
    this.timeoutMs = resolveTimeout(config.timeoutMs, runtimeConfig.requestTimeoutMs);
    this.fetchImplementation =
      config.fetchImplementation ??
      ((input: RequestInfo | URL, init?: RequestInit) =>
        globalThis.fetch(input, init));
    this.defaultHeaders = config.defaultHeaders;
  }

  async request<TResponse, TBody = undefined>(
    request: HttpRequest<TBody>,
  ): Promise<TResponse> {
    const method = request.method ?? 'GET';
    const url = this.resolveUrl(request.path, request.query);
    const controller = new AbortController();
    const timeoutMs = resolveTimeout(request.timeoutMs, this.timeoutMs);
    let didTimeout = false;

    const timeoutId = setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, timeoutMs);
    const detachAbort = relayAbortSignal(request.signal, controller);

    try {
      const headers = this.createHeaders(request.headers);
      const serializedBody = this.serializeBody(request.body, headers, url);

      const response = await this.fetchImplementation(url, {
        method,
        headers,
        body: serializedBody,
        signal: controller.signal,
      });
      const responseBody = await readResponseBody(response);

      if (!response.ok) {
        throw createResponseError(response, responseBody, url);
      }

      return responseBody as TResponse;
    } catch (error) {
      if (isApiError(error)) {
        throw error;
      }

      if (didTimeout) {
        throw new ApiError(
          `La solicitud superó el tiempo máximo de ${timeoutMs} ms.`,
          { status: 0, code: 'TIMEOUT', url, cause: error },
        );
      }

      if (request.signal?.aborted || isAbortError(error)) {
        throw new ApiError('La solicitud fue cancelada antes de completarse.', {
          status: 0,
          code: 'REQUEST_ABORTED',
          url,
          cause: error,
        });
      }

      throw new ApiError(
        'No fue posible comunicarse con la API. Verifica que el servicio esté disponible.',
        { status: 0, code: 'NETWORK_ERROR', url, cause: error },
      );
    } finally {
      clearTimeout(timeoutId);
      detachAbort();
    }
  }

  get<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>({ ...options, path, method: 'GET' });
  }

  post<TResponse, TBody>(
    path: string,
    body: TBody,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>({
      ...options,
      path,
      method: 'POST',
      body,
    });
  }

  put<TResponse, TBody>(
    path: string,
    body: TBody,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>({
      ...options,
      path,
      method: 'PUT',
      body,
    });
  }

  patch<TResponse, TBody>(
    path: string,
    body: TBody,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>({
      ...options,
      path,
      method: 'PATCH',
      body,
    });
  }

  delete<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>({ ...options, path, method: 'DELETE' });
  }

  private resolveUrl(path: string, query?: QueryParameters): string {
    const url = buildApiUrl(path, this.baseUrl);
    const serializedQuery = serializeQueryParameters(query);

    if (!serializedQuery) {
      return url;
    }

    return `${url}${url.includes('?') ? '&' : '?'}${serializedQuery}`;
  }

  private createHeaders(requestHeaders?: HeadersInit): Headers {
    const headers = new Headers(this.defaultHeaders);
    new Headers(requestHeaders).forEach((value, key) => headers.set(key, value));

    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    return headers;
  }

  private serializeBody(
    body: unknown,
    headers: Headers,
    url: string,
  ): string | undefined {
    if (body === undefined) {
      return undefined;
    }

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    try {
      return JSON.stringify(body);
    } catch (error) {
      throw new ApiError('No fue posible serializar el cuerpo de la solicitud.', {
        status: 0,
        code: 'REQUEST_SERIALIZATION_ERROR',
        url,
        cause: error,
      });
    }
  }
}

export function createHttpClient(config: HttpClientConfig = {}): HttpClient {
  return new HttpClient(config);
}

export const httpClient = new HttpClient();

export default httpClient;