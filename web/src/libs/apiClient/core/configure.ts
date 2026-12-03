import type { ApiClientConfig } from '../types';

/**
 * The default base URL is empty, which keeps every request URL same-origin
 * relative (`/api/...`) — exactly what the Vite dev proxy and the Playwright
 * E2E harness rely on. The app supplies `VITE_API_URL` at boot through
 * `configureApiClient`, so the library itself stays environment-agnostic.
 */
export const DEFAULT_API_CLIENT_BASE_URL = '';

const DEFAULT_CONFIG: ApiClientConfig = {
  baseUrl: DEFAULT_API_CLIENT_BASE_URL,
};

let config: ApiClientConfig = DEFAULT_CONFIG;

/** Override the base URL — the composition seam. */
export const configureApiClient = (
  overrides: Partial<ApiClientConfig>,
): void => {
  config = { ...config, ...overrides };
};

/** Restore the same-origin default. */
export const resetApiClient = (): void => {
  config = DEFAULT_CONFIG;
};

export const getApiClientConfig = (): ApiClientConfig => config;
