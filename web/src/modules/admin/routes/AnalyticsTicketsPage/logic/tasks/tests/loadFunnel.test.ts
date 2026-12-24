import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import {
  selectAnalyticsFunnel,
  selectAnalyticsFunnelStatus,
  setAnalyticsFunnel,
} from '~/store/analytics';

import type { TicketFunnel } from '~/types/analytics';

import { STATUS } from '~/constants';

import { apiCalls } from '~/test/api-mock';
import { loadFunnel } from '../loadFunnel';
import { deferred, FUNNEL_OK, SENTINEL_FUNNEL, stubFunnelApi } from './helpers';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('loadFunnel Task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setAnalyticsFunnel(SENTINEL_FUNNEL));
  });

  it('GETs the funnel loading up front and stores the answer verbatim', async () => {
    const pending = deferred<TicketFunnel>();
    stubFunnelApi(api, () => pending.promise);

    const run = loadFunnel();

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({
        path: '/api/analytics/funnel',
        method: 'GET',
      }),
    ]);
    expect(selectAnalyticsFunnel(store.getState())).toEqual(SENTINEL_FUNNEL);
    expect(selectAnalyticsFunnelStatus(store.getState())).toBe(STATUS.LOADING);

    pending.resolve(FUNNEL_OK);

    expect(await run).toEqual({ status: STATUS.SUCCESS });
    expect(selectAnalyticsFunnel(store.getState())).toEqual(FUNNEL_OK);
    expect(selectAnalyticsFunnelStatus(store.getState())).toBe(STATUS.SUCCESS);
  });

  it('reports the failure and keeps the stored funnel', async () => {
    stubFunnelApi(api, () => {
      throw new Error('offline');
    });

    const result = await loadFunnel();

    expect(result).toEqual({ status: STATUS.ERROR, message: 'offline' });
    expect(selectAnalyticsFunnelStatus(store.getState())).toBe(STATUS.ERROR);
    expect(selectAnalyticsFunnel(store.getState())).toEqual(SENTINEL_FUNNEL);
  });
});
