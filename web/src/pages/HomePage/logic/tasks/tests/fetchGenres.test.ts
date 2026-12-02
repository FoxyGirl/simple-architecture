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
import { lastGenresCall, stubApi } from '~/test/api-mock';

import { abortGenresFetch, fetchGenres } from '../fetchGenres';

import { GENRES_OK, SENTINEL_GENRES } from './helpers';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('fetchGenres Task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setShowsGenres(SENTINEL_GENRES));
  });

  afterEach(() => {
    abortGenresFetch();
  });

  it('requests the explicit query and stores the genres', async () => {
    store.dispatch(setShowsGenresError('stale failure'));
    stubApi(api, { genres: () => GENRES_OK });

    const result = await fetchGenres('office');

    expect(lastGenresCall(api)?.params.get('q')).toBe('office');
    expect(result).toEqual({
      status: STATUS.SUCCESS,
      genres: GENRES_OK.genres,
    });
    expect(selectGenres(store.getState())).toEqual(GENRES_OK.genres);
    expect(selectGenresError(store.getState())).toBeNull();
  });

  it('on a request failure reports the message and stores it as the genres error', async () => {
    stubApi(api, {
      genres: () => {
        throw new Error('API request failed with status 500');
      },
    });

    const result = await fetchGenres('office');

    expect(result).toEqual({
      status: STATUS.ERROR,
      message: 'API request failed with status 500',
    });
    expect(selectGenres(store.getState())).toEqual(SENTINEL_GENRES);
    expect(selectGenresError(store.getState())).toBe(
      'API request failed with status 500',
    );
  });

  it('exposes a plain function interface — no React hooks, no other state', async () => {
    const taskModule = await import('../fetchGenres');

    expect(Object.keys(taskModule).sort()).toEqual([
      'abortGenresFetch',
      'fetchGenres',
    ]);
    expect(
      Object.values(taskModule).every((fn) => typeof fn === 'function'),
    ).toBe(true);
  });
});
