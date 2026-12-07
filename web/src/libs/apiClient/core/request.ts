import type { QueryParam, RequestJsonOptions } from '../types';

import { getApiClientConfig } from './configure';
import { ApiError } from './errors';

// `URLSearchParams` form-urlencodes both keys and values (spaces as `+`),
// matching the URL-mirror encoding of `utils/search-state.ts`; servers decode
// `+` and `%20` identically.
const encodeParams = (params: QueryParam[]): string => {
  const search = new URLSearchParams();

  for (const [key, value] of params) {
    search.append(key, String(value));
  }

  return search.toString();
};

/**
 * Builds the full URL of an API endpoint: the configured base URL, the path
 * and the form-urlencoded query parameters. With the default base URL the
 * result stays the same-origin relative URL (`/api/search?...`). Internal to
 * the library: requests resolve their own URLs and only `resolveApiUrl` is
 * published for consumers.
 */
export const buildApiUrl = (
  path: string,
  params: QueryParam[] = [],
): string => {
  const query = encodeParams(params);

  return `${getApiClientConfig().baseUrl}${path}${query ? `?${query}` : ''}`;
};

/**
 * Resolves the full URL of an API endpoint without a request — the only
 * public URL builder. The app uses it at boot to compose the feature-flag
 * stream URL for `configureFeatureFlags`, which the request layer never
 * fetches itself. Tasks never call it: they hand a path to `requestJson`.
 */
export const resolveApiUrl = (path: string): string => buildApiUrl(path);

// A defined body travels as JSON with the matching content type; an
// absent body stays a plain (GET) request with no body property at all.
const buildRequestInit = ({
  method = 'GET',
  body,
  signal,
}: RequestJsonOptions): RequestInit => {
  const init: RequestInit = {
    method,
    signal,
    credentials: 'include',
  };

  if (body !== undefined) {
    init.body = JSON.stringify(body);
    init.headers = { 'Content-Type': 'application/json' };
  }

  return init;
};

// The backend answers failures with `{ error: string }`. A non-JSON or
// shapeless error body falls back to the status-based message.
const readErrorMessage = async (response: Response): Promise<string> => {
  const fallback = `API request failed with status ${response.status}`;

  try {
    const body: unknown = await response.json();

    if (
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof body.error === 'string'
    ) {
      return body.error;
    }
  } catch {
    // Keep the status-based fallback.
  }

  return fallback;
};

/**
 * Requests the API `path` (e.g. `/api/search`) and parses the JSON body of
 * the response. The request layer resolves the URL itself: the configured
 * base URL, the path and the form-urlencoded `params`. The second argument is
 * either the {@link RequestJsonOptions} — method, JSON body, query
 * parameters, signal — or, for a plain GET, just the `AbortSignal`. A non-OK
 * response becomes a normalized {@link ApiError} carrying the backend's
 * `error` message; an aborted request keeps throwing its `AbortError` so
 * superseded runs stay recognisable to the caller.
 */
export const requestJson = async <T>(
  path: string,
  init: RequestJsonOptions | AbortSignal = {},
): Promise<T> => {
  const options = init instanceof AbortSignal ? { signal: init } : init;

  const response = await fetch(
    buildApiUrl(path, options.params),
    buildRequestInit(options),
  );

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  return (await response.json()) as T;
};
