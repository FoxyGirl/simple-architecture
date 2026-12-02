import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import { selectShowsError, setShowsError, setShowsResult } from '~/store/shows';
import { lastSearchCall, stubApi } from '~/test/api-mock';

import { abortShowsFetch, fetchShowsPage } from '../fetchShowsPage';

import {
  PAGE_NEWER,
  PAGE_OK,
  REQUEST,
  SENTINEL,
  abortError,
  deferred,
} from './helpers';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('fetchShowsPage Task cancellation', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setShowsResult(SENTINEL));
  });

  afterEach(() => {
    abortShowsFetch();
  });

  it('a newer run aborts the superseded request and only its data reaches the store', async () => {
    const older = deferred();
    const newer = deferred();
    const signals: AbortSignal[] = [];

    stubApi(api, {
      search: (call) => {
        if (call.signal) signals.push(call.signal);
        return signals.length === 1 ? older.promise : newer.promise;
      },
    });

    const runOlder = fetchShowsPage(REQUEST);
    const runNewer = fetchShowsPage({ ...REQUEST, query: 'friends' });

    expect(signals[0]?.aborted).toBe(true);

    older.reject(abortError());
    newer.resolve(PAGE_NEWER);

    await expect(runOlder).resolves.toEqual({ status: STATUS.ABORTED });
    expect(await runNewer).toEqual({
      status: STATUS.SUCCESS,
      page: PAGE_NEWER,
    });
    expect(store.getState().shows.result).toEqual(PAGE_NEWER);
  });

  it('an aborted run settles as aborted and records no failure', async () => {
    store.dispatch(setShowsError('older failure'));
    stubApi(api, {
      search: (call) =>
        new Promise((_, reject) => {
          call.signal?.addEventListener('abort', () => reject(abortError()));
        }),
    });

    const run = fetchShowsPage(REQUEST);

    // Starting a run supersedes the stored failure up front; the abort must
    // not resurrect it.
    expect(selectShowsError(store.getState())).toBeNull();
    expect(lastSearchCall(api)?.signal?.aborted).toBe(false);

    abortShowsFetch();

    await expect(run).resolves.toEqual({ status: STATUS.ABORTED });
    expect(store.getState().shows.result).toEqual(SENTINEL);
    expect(selectShowsError(store.getState())).toBeNull();
  });

  it('a response that resolves after its request was aborted never dispatches', async () => {
    const pending = deferred();
    stubApi(api, { search: () => pending.promise });

    const run = fetchShowsPage(REQUEST);
    abortShowsFetch();
    pending.resolve(PAGE_OK);

    await expect(run).resolves.toEqual({ status: STATUS.ABORTED });
    expect(store.getState().shows.result).toEqual(SENTINEL);
  });
});
