import type { Mock } from 'vitest';
import { expect, vi } from 'vitest';

import type { AnalyticsEvent, AnalyticsUserSummary } from '~/types/analytics';

import { ANALYTICS_USER_KIND } from '~/constants';

import { notify } from '~/features/notification';
import { toCall, type ApiCall } from '~/test/api-call';

// Shared fixtures for the analytics viewer Task suites.

export const user = (id: string, eventCount: number): AnalyticsUserSummary => ({
  id,
  kind: ANALYTICS_USER_KIND.USER,
  label: id,
  eventCount,
  lastEventAt: 1765450000000,
});

export const visitor = (
  id: string,
  eventCount: number,
): AnalyticsUserSummary => ({
  id,
  kind: ANALYTICS_USER_KIND.ANONYMOUS,
  label: id,
  eventCount,
  lastEventAt: 1765450000000,
});

// Data already in the Entity — must survive failed or aborted runs.
export const SENTINEL_USERS = [user('old@test.dev', 1)];
export const SENTINEL_EVENTS = [historyEvent('old', 1)];

export const USERS_OK = [user('admin@test.dev', 128), visitor('7f3ae2c1', 17)];
export const STALE_USERS = [user('stale@test.dev', 5)];

export const EVENTS_OK = [historyEvent('e1', 100), historyEvent('e2', 200)];
export const STALE_EVENTS = [historyEvent('stale', 50)];

export function historyEvent(id: string, timestamp: number): AnalyticsEvent {
  return {
    id,
    userId: 'admin@test.dev',
    userKind: ANALYTICS_USER_KIND.USER,
    // A fixture name outside the catalog: the catalog suite forbids event
    // name literals anywhere but events.ts, and the viewer reads names
    // opaquely, so fixtures carry an arbitrary snake_case name.
    name: 'fixture_event',
    payload: { query: 'breaking bad' },
    timestamp,
  };
}

export const abortError = (): Error =>
  Object.assign(new Error('The operation was aborted'), {
    name: 'AbortError',
  });

export const deferred = <T = unknown>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
};

/** Routes the mocked `requestJson` to the two analytics viewer endpoints. */
export const stubAnalyticsApi = (
  mock: Mock,
  routes: {
    users?: (call: ApiCall) => unknown;
    history?: (call: ApiCall) => unknown;
  },
): void => {
  mock.mockImplementation(async (url: string, init?: unknown) => {
    const call = toCall(url, init);

    if (call.path === '/api/analytics/users' && call.method === 'GET') {
      return routes.users?.(call);
    }

    if (
      call.path.startsWith('/api/analytics/users/') &&
      call.path.endsWith('/events')
    ) {
      return routes.history?.(call);
    }

    throw new Error(`Unexpected API call: ${call.method} ${url}`);
  });
};

const TOAST_METHODS = [
  'success',
  'error',
  'info',
  'warning',
  'loading',
] as const;

/** Clears every toast spy of a mocked `~/features/notification` barrel. */
export const clearToasts = (): void => {
  for (const name of TOAST_METHODS) vi.mocked(notify[name]).mockClear();
};

/** Asserts the Tasks stayed fire-and-forget: no toast of any kind. */
export const expectNoToasts = (): void => {
  for (const name of TOAST_METHODS) {
    expect(notify[name]).not.toHaveBeenCalled();
  }
};
