import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import {
  selectAnalyticsEvents,
  selectAnalyticsEventsStatus,
  selectAnalyticsSelectedUserId,
  setAnalyticsEvents,
  setAnalyticsSelection,
} from '~/store/analytics';

import type { AnalyticsEvent } from '~/types/analytics';

import { STATUS } from '~/constants';

import { apiCalls } from '~/test/api-mock';
import { loadUserHistory } from '../loadUserHistory';
import {
  clearToasts,
  deferred,
  EVENTS_OK,
  expectNoToasts,
  SENTINEL_EVENTS,
  stubAnalyticsApi,
} from './helpers';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/features/notification', () => ({
  notify: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    loading: vi.fn(),
    promise: vi.fn(),
  },
}));

const api = vi.mocked(requestJson);

const ID = 'user+one@test.dev';
const ENCODED = '/api/analytics/users/user%2Bone%40test.dev/events';

describe('loadUserHistory Task', () => {
  beforeEach(() => {
    api.mockReset();
    clearToasts();
    store.dispatch(setAnalyticsSelection('previous@test.dev'));
    store.dispatch(setAnalyticsEvents(SENTINEL_EVENTS));
  });

  it('GETs the encoded identity history and stores it without touching the selection', async () => {
    stubAnalyticsApi(api, { history: () => EVENTS_OK });

    const result = await loadUserHistory(ID);

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: ENCODED, method: 'GET' }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS });
    expect(selectAnalyticsSelectedUserId(store.getState())).toBe(
      'previous@test.dev',
    );
    expect(selectAnalyticsEvents(store.getState())).toEqual(EVENTS_OK);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.SUCCESS);
    expectNoToasts();
  });

  it('marks the history region loading up front without resetting the selection', async () => {
    const pending = deferred<AnalyticsEvent[]>();
    stubAnalyticsApi(api, { history: () => pending.promise });

    const run = loadUserHistory(ID);

    expect(selectAnalyticsSelectedUserId(store.getState())).toBe(
      'previous@test.dev',
    );
    expect(selectAnalyticsEvents(store.getState())).toEqual(SENTINEL_EVENTS);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.LOADING);

    pending.resolve(EVENTS_OK);
    await run;

    expect(selectAnalyticsEvents(store.getState())).toEqual(EVENTS_OK);
  });

  it('reports the failure, marks the region and leaves the selection and events untouched', async () => {
    stubAnalyticsApi(api, {
      history: () => {
        throw new Error('offline');
      },
    });

    const result = await loadUserHistory(ID);

    expect(result).toEqual({ status: STATUS.ERROR, message: 'offline' });
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.ERROR);
    expect(selectAnalyticsEvents(store.getState())).toEqual(SENTINEL_EVENTS);
    expect(selectAnalyticsSelectedUserId(store.getState())).toBe(
      'previous@test.dev',
    );
    expectNoToasts();
  });
});
