/** The HTTP methods the request layer speaks. */
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

/**
 * The options of `requestJson`: the HTTP method (default GET), a JSON body —
 * any defined value is serialized with the matching content type — the query
 * parameters appended to the path, and the abort signal. The request layer
 * also accepts a bare `AbortSignal` where a caller only needs cancellation.
 */
export type RequestJsonOptions = {
  method?: HttpMethod;
  body?: unknown;
  params?: QueryParam[];
  signal?: AbortSignal;
};

/**
 * A single query-parameter pair used when building API URLs, e.g.
 * `['genre', 'Comedy']`. Keys and values are form-urlencoded by the request
 * layer (`URLSearchParams`).
 */
export type QueryParam = [key: string, value: string | number];

/**
 * The resolved client configuration: the base URL that prefixes every API
 * request. The default is empty, keeping the request URLs same-origin
 * relative (`/api/...`); the app supplies `VITE_API_URL` at boot through
 * `configureApiClient`.
 */
export type ApiClientConfig = {
  baseUrl: string;
};
