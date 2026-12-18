import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import {
  selectAnalyticsUsers,
  selectAnalyticsUsersStatus,
  setAnalyticsUsers,
} from '~/store/analytics';

import type { AnalyticsUserSummary } from '~/types/analytics';

import { STATUS } from '~/constants';

import { apiCalls } from '~/test/api-mock';
import { loadAnalyticsUsers } from '../loadAnalyticsUsers';
import {
  clearToasts,
  deferred,
  expectNoToasts,
  SENTINEL_USERS,
  stubAnalyticsApi,
  USERS_OK,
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

describe('loadAnalyticsUsers Task', () => {
  beforeEach(() => {
    api.mockReset();
    clearToasts();
    store.dispatch(setAnalyticsUsers(SENTINEL_USERS));
  });

  it('GETs the identity list and stores the answer verbatim', async () => {
    stubAnalyticsApi(api, { users: () => USERS_OK });

    const result = await loadAnalyticsUsers();

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/analytics/users', method: 'GET' }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS });
    expect(selectAnalyticsUsers(store.getState())).toEqual(USERS_OK);
    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.SUCCESS);
    expectNoToasts();
  });

  it('marks the users region loading while the request is in flight', async () => {
    const pending = deferred<AnalyticsUserSummary[]>();
    stubAnalyticsApi(api, { users: () => pending.promise });

    const run = loadAnalyticsUsers();

    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.LOADING);

    pending.resolve(USERS_OK);
    await run;

    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.SUCCESS);
  });

  it('reports the failure, marks the region and keeps the stored list', async () => {
    stubAnalyticsApi(api, {
      users: () => {
        throw new Error('offline');
      },
    });

    const result = await loadAnalyticsUsers();

    expect(result).toEqual({ status: STATUS.ERROR, message: 'offline' });
    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.ERROR);
    expect(selectAnalyticsUsers(store.getState())).toEqual(SENTINEL_USERS);
    expectNoToasts();
  });
});
