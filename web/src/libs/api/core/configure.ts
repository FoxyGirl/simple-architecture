import type { ApiConfig } from '../types';

import { createSseMessageSource } from './sseMessageSource';

/**
 * The default base URL is empty, which keeps every request URL same-origin
 * relative (`/api/...`) — exactly what the Vite dev proxy and the Playwright
 * E2E harness rely on. The app supplies `VITE_API_URL` at boot through
 * `configureApi`, so the library itself stays environment-agnostic.
 */
export const DEFAULT_API_BASE_URL = '';

/**
 * Neutral defaults: an empty messages path keeps the push channel inert (no
 * source is created) and the standard unnamed SSE event is the only listened
 * type until the app composes the real path and event types at boot.
 */
const DEFAULT_CONFIG: ApiConfig = {
  baseUrl: DEFAULT_API_BASE_URL,
  messagesPath: '',
  eventTypes: ['message'],
  createMessageSource: createSseMessageSource,
};

let config: ApiConfig = DEFAULT_CONFIG;

/**
 * Override the API configuration — the composition seam. The app supplies the
 * base URL, the push messages path and the event types at boot.
 */
export const configureApi = (overrides: Partial<ApiConfig>): void => {
  config = { ...config, ...overrides };
};

/** Restore the neutral defaults: same-origin requests and an inert stream. */
export const resetApi = (): void => {
  config = DEFAULT_CONFIG;
};

export const getApiConfig = (): ApiConfig => config;
