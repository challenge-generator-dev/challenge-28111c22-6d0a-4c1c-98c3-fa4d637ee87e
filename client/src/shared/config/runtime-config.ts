export const DEFAULT_API_BASE_URL = 'http://localhost:3000';
export const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;

export interface RuntimeConfig {
  readonly apiBaseUrl: string;
  readonly requestTimeoutMs: number;
  readonly mode: string;
  readonly isDevelopment: boolean;
}

export interface PublicRuntimeEnvironment {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly MODE?: string;
  readonly DEV?: boolean;
}

/**
 * Normaliza la URL pública de la API. Solo se admiten variables VITE_ sin
 * credenciales: cualquier secreto debe permanecer en el servidor.
 */
export function normalizeApiBaseUrl(
  value: string | undefined,
  fallback: string = DEFAULT_API_BASE_URL,
): string {
  const safeFallback = fallback.trim().replace(/\/+$/, '') || DEFAULT_API_BASE_URL;
  const candidate = value?.trim();

  if (!candidate) {
    return safeFallback;
  }

  const withoutTrailingSlashes = candidate.replace(/\/+$/, '');
  if (!withoutTrailingSlashes) {
    return safeFallback;
  }

  if (
    /^https?:\/\//i.test(withoutTrailingSlashes) ||
    withoutTrailingSlashes.startsWith('/')
  ) {
    return withoutTrailingSlashes;
  }

  return `http://${withoutTrailingSlashes}`;
}

export function parseRequestTimeout(value: string | undefined): number {
  if (!value?.trim()) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  return Math.max(1, Math.floor(parsed));
}

export function createRuntimeConfig(env: PublicRuntimeEnvironment): RuntimeConfig {
  const mode = env.MODE?.trim() || (env.DEV === false ? 'production' : 'development');

  return {
    apiBaseUrl: normalizeApiBaseUrl(env.VITE_API_BASE_URL),
    requestTimeoutMs: parseRequestTimeout(env.VITE_API_TIMEOUT_MS),
    mode,
    isDevelopment: mode !== 'production',
  };
}

export const runtimeConfig: RuntimeConfig = createRuntimeConfig(import.meta.env);

export const API_BASE_URL = runtimeConfig.apiBaseUrl;
export const REQUEST_TIMEOUT_MS = runtimeConfig.requestTimeoutMs;

export function buildApiUrl(
  path: string,
  baseUrl: string = runtimeConfig.apiBaseUrl,
): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedBaseUrl = normalizeApiBaseUrl(baseUrl);
  const normalizedPath = path.replace(/^\/+/, '');

  return normalizedPath
    ? `${normalizedBaseUrl}/${normalizedPath}`
    : normalizedBaseUrl;
}

export default runtimeConfig;