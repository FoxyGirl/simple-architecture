import type { Mock } from 'vitest';

import { toCall } from './api-call';

export type AdminApiRoutes = {
  authMe?: () => unknown;
  login?: (email: string) => unknown;
  featureFlags?: () => unknown;
  toggleFeatureFlag?: (name: string, value: boolean) => unknown;
  createFeatureFlag?: (name: string, value: boolean) => unknown;
  deleteFeatureFlag?: (name: string) => unknown;
};

/**
 * Routes the AdminPage's API boundaries — the boot session restore and the
 * feature-flag endpoints. Task, page and route suites stub the shared request
 * boundary with this helper; an unmounted call to any other endpoint fails
 * loudly.
 */
export const stubAdminApi = (mock: Mock, routes: AdminApiRoutes = {}): void => {
  mock.mockImplementation(async (url: string, init?: unknown) => {
    const call = toCall(url, init);

    if (call.path === '/api/auth/me' && call.method === 'GET') {
      return routes.authMe?.();
    }

    if (call.path === '/api/auth/login' && call.method === 'POST') {
      return routes.login?.((call.body as { email: string }).email);
    }

    if (call.path === '/api/feature-flags' && call.method === 'GET') {
      return routes.featureFlags?.();
    }

    if (call.path === '/api/feature-flags' && call.method === 'POST') {
      const body = call.body as { name: string; value: boolean };
      return routes.createFeatureFlag?.(body.name, body.value);
    }

    if (call.path.startsWith('/api/feature-flags/')) {
      const name = decodeURIComponent(
        call.path.slice('/api/feature-flags/'.length),
      );

      if (call.method === 'PATCH') {
        return routes.toggleFeatureFlag?.(
          name,
          (call.body as { value: boolean }).value,
        );
      }

      if (call.method === 'DELETE') {
        return routes.deleteFeatureFlag?.(name);
      }
    }

    throw new Error(`Unexpected API call: ${call.method} ${url}`);
  });
};
