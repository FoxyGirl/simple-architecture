import type { Mock } from 'vitest';

import type { TicketFunnel } from '~/types/analytics';

import { toCall, type ApiCall } from '~/test/api-call';

// Shared fixtures for the funnel Task suites.
export const FUNNEL_OK: TicketFunnel = {
  stages: [
    { stage: 'flow_start', attempts: 12, identities: 9 },
    { stage: 'hall_select', attempts: 8, identities: 7 },
    { stage: 'showtime_select', attempts: 6, identities: 5 },
    { stage: 'seat_select', attempts: 4, identities: 4 },
    { stage: 'summary_open', attempts: 3, identities: 3 },
    { stage: 'purchased', attempts: 2, identities: 2 },
  ],
  outcomes: { purchased: 2, error: 1, abandoned: 9 },
  stoppedAt: [
    { stage: 'flow_start', attempts: 4 },
    { stage: 'showtime_select', attempts: 3 },
  ],
  errorReasons: [{ message: 'Payment declined', count: 1 }],
  signInDetours: 3,
  generatedAt: 1765450000000,
};

// Data already in the Entity — must survive failed or aborted runs.
export const SENTINEL_FUNNEL: TicketFunnel = {
  ...FUNNEL_OK,
  stages: [{ stage: 'flow_start', attempts: 1, identities: 1 }],
  outcomes: { purchased: 0, error: 0, abandoned: 1 },
  stoppedAt: [{ stage: 'flow_start', attempts: 1 }],
  errorReasons: [],
  signInDetours: 0,
};

export const STALE_FUNNEL: TicketFunnel = {
  ...FUNNEL_OK,
  generatedAt: 1765450001000,
};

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

/** Routes the mocked `requestJson` to the funnel endpoint. */
export const stubFunnelApi = (
  mock: Mock,
  funnel?: (call: ApiCall) => unknown,
): void => {
  mock.mockImplementation(async (url: string, init?: unknown) => {
    const call = toCall(url, init);

    if (call.path === '/api/analytics/funnel' && call.method === 'GET') {
      return funnel?.(call);
    }

    throw new Error(`Unexpected API call: ${call.method} ${url}`);
  });
};
