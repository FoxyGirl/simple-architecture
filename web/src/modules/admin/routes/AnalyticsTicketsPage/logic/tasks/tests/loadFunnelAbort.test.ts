import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { selectAnalyticsFunnel, setAnalyticsFunnel } from '~/store/analytics';

import type { TicketFunnel } from '~/types/analytics';

import { STATUS } from '~/constants';

import { loadFunnel } from '../loadFunnel';
import {
  abortError,
  deferred,
  FUNNEL_OK,
  SENTINEL_FUNNEL,
  STALE_FUNNEL,
  stubFunnelApi,
} from './helpers';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('loadFunnel Task cancellation', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setAnalyticsFunnel(SENTINEL_FUNNEL));
  });

  it('a newer run aborts the superseded request and only its payload lands', async () => {
    const older = deferred<TicketFunnel>();
    const newer = deferred<TicketFunnel>();
    const signals: AbortSignal[] = [];
    stubFunnelApi(api, (call) => {
      if (call.signal) signals.push(call.signal);

      return signals.length === 1 ? older.promise : newer.promise;
    });

    const runOlder = loadFunnel();
    const runNewer = loadFunnel();

    expect(signals[0]?.aborted).toBe(true);

    older.reject(abortError());
    newer.resolve(FUNNEL_OK);

    await expect(runOlder).resolves.toEqual({ status: STATUS.ABORTED });
    expect(await runNewer).toEqual({ status: STATUS.SUCCESS });
    expect(selectAnalyticsFunnel(store.getState())).toEqual(FUNNEL_OK);
  });

  it('a funnel that arrives after its run was superseded never dispatches', async () => {
    const stale = deferred<TicketFunnel>();
    const newer = deferred<TicketFunnel>();
    let calls = 0;
    stubFunnelApi(api, () => {
      calls += 1;

      return calls === 1 ? stale.promise : newer.promise;
    });

    const runStale = loadFunnel();
    const runNewer = loadFunnel();

    stale.resolve(STALE_FUNNEL);
    newer.resolve(FUNNEL_OK);

    await expect(runStale).resolves.toEqual({ status: STATUS.ABORTED });
    await runNewer;

    expect(selectAnalyticsFunnel(store.getState())).toEqual(FUNNEL_OK);
  });
});
