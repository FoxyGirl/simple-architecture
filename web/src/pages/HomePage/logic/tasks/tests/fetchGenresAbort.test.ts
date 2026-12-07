import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import {
  selectGenres,
  selectGenresError,
  setShowsGenres,
  setShowsGenresError,
} from '~/store/shows';
import { genresCalls, lastGenresCall, stubApi } from '~/test/api-mock';
import type { GenresResponse } from '~/types';

import { abortGenresFetch, fetchGenres } from '../fetchGenres';

import {
  abortError,
  deferred,
  GENRES_NEWER,
  GENRES_OK,
  SENTINEL_GENRES,
} from './helpers';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('fetchGenres Task cancellation', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setShowsGenres(SENTINEL_GENRES));
  });

  afterEach(() => {
    abortGenresFetch();
  });

  it('a newer run aborts the superseded request and only its data reaches the store', async () => {
    const older = deferred<GenresResponse>();
    const newer = deferred<GenresResponse>();
    const signals: AbortSignal[] = [];

    stubApi(api, {
      genres: (call) => {
        if (call.signal) signals.push(call.signal);
        return signals.length === 1 ? older.promise : newer.promise;
      },
    });

    const runOlder = fetchGenres('office');
    const runNewer = fetchGenres('friends');

    expect(signals[0]?.aborted).toBe(true);

    older.reject(abortError());
    newer.resolve(GENRES_NEWER);

    await expect(runOlder).resolves.toEqual({ status: STATUS.ABORTED });
    expect(await runNewer).toEqual({
      status: STATUS.SUCCESS,
      genres: GENRES_NEWER.genres,
    });
    expect(selectGenres(store.getState())).toEqual(GENRES_NEWER.genres);
  });

  it('an aborted run settles as aborted and records no failure', async () => {
    store.dispatch(setShowsGenresError('older failure'));
    stubApi(api, {
      genres: (call) =>
        new Promise((_, reject) => {
          call.signal?.addEventListener('abort', () => reject(abortError()));
        }),
    });

    const run = fetchGenres('office');

    // Starting a run supersedes the stored failure up front; the abort must
    // not resurrect it.
    expect(selectGenresError(store.getState())).toBeNull();
    expect(lastGenresCall(api)?.signal?.aborted).toBe(false);

    abortGenresFetch();

    await expect(run).resolves.toEqual({ status: STATUS.ABORTED });
    expect(selectGenres(store.getState())).toEqual(SENTINEL_GENRES);
    expect(selectGenresError(store.getState())).toBeNull();
  });

  it('a response that resolves after its request was aborted never dispatches', async () => {
    const pending = deferred<GenresResponse>();
    stubApi(api, { genres: () => pending.promise });

    const run = fetchGenres('office');
    abortGenresFetch();
    pending.resolve(GENRES_OK);

    await expect(run).resolves.toEqual({ status: STATUS.ABORTED });
    expect(selectGenres(store.getState())).toEqual(SENTINEL_GENRES);
    expect(genresCalls(api)).toHaveLength(1);
  });
});
