import type { QueryParam } from '~/libs/apiClient';

/**
 * One call the Task made through `requestJson`, parsed back into the parts
 * the suites assert on. The request layer itself is covered by its own
 * suite, so Task and component suites stub it at this boundary.
 */
export type ApiCall = {
  path: string;
  method: string;
  params: URLSearchParams;
  body: unknown;
  signal: AbortSignal | undefined;
};

// The Task calls the mocked `requestJson` before the real layer serializes
// the body, so a body is either the raw value or an already encoded string.
const decodeBody = (body: unknown): unknown => {
  if (typeof body !== 'string') return body;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
};

// The request layer appends the `params` option to the URL itself, so the
// suite rebuilds the same URLSearchParams serialization from that option.
const toParams = (params: QueryParam[] = []): URLSearchParams => {
  const search = new URLSearchParams();

  for (const [key, value] of params) {
    search.append(key, String(value));
  }

  return search;
};

export const toCall = (path: string, init: unknown): ApiCall => {
  const target = new URL(path, 'http://api.test');
  const options =
    init instanceof AbortSignal
      ? { signal: init }
      : (init as
          | {
              method?: string;
              body?: unknown;
              params?: QueryParam[];
              signal?: AbortSignal;
            }
          | undefined);

  return {
    path: target.pathname,
    method: options?.method ?? 'GET',
    params: toParams(options?.params),
    body: decodeBody(options?.body),
    signal: options?.signal,
  };
};
