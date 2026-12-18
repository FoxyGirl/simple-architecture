import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import {
  selectAnalyticsEvents,
  selectAnalyticsSelectedUserId,
  setAnalyticsEvents,
  setAnalyticsSelection,
} from '~/store/analytics';

import type { AnalyticsEvent } from '~/types/analytics';

import { STATUS } from '~/constants';

import { loadUserHistory } from '../loadUserHistory';
import { setAnalyticsUser } from '../setAnalyticsUser';
import {
  abortError,
  deferred,
  EVENTS_OK,
  SENTINEL_EVENTS,
  STALE_EVENTS,
  stubAnalyticsApi,
} from './helpers';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const ID = 'user+one@test.dev';

// Cancellation of the history Task: selecting another identity aborts the
// superseded request, and a history that arrives after its run was superseded
// never reaches the Entity — the applied selection still moves on.
describe('loadUserHistory Task cancellation', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setAnalyticsSelection('previous@test.dev'));
    store.dispatch(setAnalyticsEvents(SENTINEL_EVENTS));
  });

  it('a newer selection aborts the superseded history run', async () => {
    const older = deferred<AnalyticsEvent[]>();
    const newer = deferred<AnalyticsEvent[]>();
    const signals: AbortSignal[] = [];
    stubAnalyticsApi(api, {
      history: (call) => {
        if (call.signal) signals.push(call.signal);

        return signals.length === 1 ? older.promise : newer.promise;
      },
    });

    setAnalyticsUser('first@test.dev');
    const runOlder = loadUserHistory('first@test.dev');
    setAnalyticsUser(ID);
    const runNewer = loadUserHistory(ID);

    expect(signals[0]?.aborted).toBe(true);

    older.reject(abortError());
    newer.resolve(EVENTS_OK);

    await expect(runOlder).resolves.toEqual({ status: STATUS.ABORTED });
    expect(await runNewer).toEqual({ status: STATUS.SUCCESS });
    expect(selectAnalyticsSelectedUserId(store.getState())).toBe(ID);
    expect(selectAnalyticsEvents(store.getState())).toEqual(EVENTS_OK);
  });

  it('a history that arrives after its run was superseded never dispatches', async () => {
    const stale = deferred<AnalyticsEvent[]>();
    const newer = deferred<AnalyticsEvent[]>();
    let calls = 0;
    stubAnalyticsApi(api, {
      history: () => {
        calls += 1;

        return calls === 1 ? stale.promise : newer.promise;
      },
    });

    const runStale = loadUserHistory('first@test.dev');
    const runNewer = loadUserHistory(ID);

    stale.resolve(STALE_EVENTS);
    newer.resolve(EVENTS_OK);

    await expect(runStale).resolves.toEqual({ status: STATUS.ABORTED });
    await runNewer;

    expect(selectAnalyticsEvents(store.getState())).toEqual(EVENTS_OK);
  });
});
