import type { ApiConfig } from '../types';

/**
 * The default base URL is empty, which keeps every request URL same-origin
 * relative (`/api/...`) — exactly what the Vite dev proxy and the Playwright
 * E2E harness rely on. The app supplies `VITE_API_URL` at boot through
 * `configureApi`, so the library itself stays environment-agnostic.
 */
export const DEFAULT_API_BASE_URL = '';

const DEFAULT_CONFIG: ApiConfig = {
  baseUrl: DEFAULT_API_BASE_URL,
};

let config: ApiConfig = DEFAULT_CONFIG;

/** Override the base URL — the composition seam. */
export const configureApi = (overrides: Partial<ApiConfig>): void => {
  config = { ...config, ...overrides };
};

/** Restore the same-origin default. */
export const resetApi = (): void => {
  config = DEFAULT_CONFIG;
};

export const getApiConfig = (): ApiConfig => config;
