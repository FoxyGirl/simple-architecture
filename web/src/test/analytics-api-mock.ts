import type { Mock } from 'vitest';

import { toCall, type ApiCall } from './api-call';

export type AnalyticsApiRoutes = {
  authMe?: () => unknown;
  login?: (email: string) => unknown;
  users?: (call: ApiCall) => unknown;
  history?: (userId: string, call: ApiCall) => unknown;
};

/**
 * Routes the analytics viewer's API boundaries — the boot session restore and
 * the two viewer endpoints. Route and page suites stub the shared request
 * boundary with this helper; the viewer endpoints default to empty lists so a
 * suite that mounts the page without caring about its data never trips, and
 * an unmounted call to any other endpoint fails loudly.
 */
export const stubAnalyticsApi = (
  mock: Mock,
  routes: AnalyticsApiRoutes = {},
): void => {
  mock.mockImplementation(async (url: string, init?: unknown) => {
    const call = toCall(url, init);

    if (call.path === '/api/auth/me' && call.method === 'GET') {
      return routes.authMe?.();
    }

    if (call.path === '/api/auth/login' && call.method === 'POST') {
      return routes.login?.((call.body as { email: string }).email);
    }

    if (call.path === '/api/analytics/users' && call.method === 'GET') {
      return routes.users?.(call) ?? [];
    }

    const match = /^\/api\/analytics\/users\/(.+)\/events$/.exec(call.path);

    if (match !== null && call.method === 'GET') {
      const userId = decodeURIComponent(match[1] ?? '');

      return routes.history?.(userId, call) ?? [];
    }

    throw new Error(`Unexpected API call: ${call.method} ${url}`);
  });
};
