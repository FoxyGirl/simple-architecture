import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { selectAnalyticsUsers, setAnalyticsUsers } from '~/store/analytics';

import type { AnalyticsUserSummary } from '~/types/analytics';

import { STATUS } from '~/constants';

import { loadAnalyticsUsers } from '../loadAnalyticsUsers';
import {
  abortError,
  deferred,
  SENTINEL_USERS,
  STALE_USERS,
  stubAnalyticsApi,
  USERS_OK,
} from './helpers';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

// Cancellation of the identity-list Task: a newer run aborts the superseded
// request, and a list that arrives after its run was superseded never reaches
// the Entity — the store keeps whatever the last settled run stored.
describe('loadAnalyticsUsers Task cancellation', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setAnalyticsUsers(SENTINEL_USERS));
  });

  it('a newer run aborts the superseded request and only its list lands', async () => {
    const older = deferred<AnalyticsUserSummary[]>();
    const newer = deferred<AnalyticsUserSummary[]>();
    const signals: AbortSignal[] = [];
    stubAnalyticsApi(api, {
      users: (call) => {
        if (call.signal) signals.push(call.signal);

        return signals.length === 1 ? older.promise : newer.promise;
      },
    });

    const runOlder = loadAnalyticsUsers();
    const runNewer = loadAnalyticsUsers();

    expect(signals[0]?.aborted).toBe(true);

    older.reject(abortError());
    newer.resolve(USERS_OK);

    await expect(runOlder).resolves.toEqual({ status: STATUS.ABORTED });
    expect(await runNewer).toEqual({ status: STATUS.SUCCESS });
    expect(selectAnalyticsUsers(store.getState())).toEqual(USERS_OK);
  });

  it('a list that arrives after its run was superseded never dispatches', async () => {
    const stale = deferred<AnalyticsUserSummary[]>();
    const newer = deferred<AnalyticsUserSummary[]>();
    let calls = 0;
    stubAnalyticsApi(api, {
      users: () => {
        calls += 1;

        return calls === 1 ? stale.promise : newer.promise;
      },
    });

    const runStale = loadAnalyticsUsers();
    const runNewer = loadAnalyticsUsers();

    stale.resolve(STALE_USERS);
    newer.resolve(USERS_OK);

    await expect(runStale).resolves.toEqual({ status: STATUS.ABORTED });
    await runNewer;

    expect(selectAnalyticsUsers(store.getState())).toEqual(USERS_OK);
  });
});
