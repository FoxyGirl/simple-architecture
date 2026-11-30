import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import {
  selectGenres,
  selectShowsError,
  setShowsResult,
  setShowsSelection,
} from '~/store/shows';
import {
  genresCalls,
  lastSearchCall,
  searchCalls,
  searchSelection,
  stubApi,
} from '~/test/api-mock';

import { abortShowsFetch } from '../fetchShowsPage';
import { abortGenresFetch } from '../fetchGenres';
import { initialGetShows } from '../initialGetShows';

import { GENRES_OK, PAGE_OK, SENTINEL } from './helpers';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const EMPTY_SELECTION = { search: '', genre: 'All genres', page: 1 };
const STORED_SELECTION = { search: 'office', genre: 'Drama', page: 2 };

describe('initialGetShows Task', () => {
  beforeEach(() => {
    api.mockReset();
    window.history.replaceState(null, '', '/');
    store.dispatch(setShowsResult(SENTINEL));
    store.dispatch(setShowsSelection(EMPTY_SELECTION));
  });

  afterEach(() => {
    abortShowsFetch();
    abortGenresFetch();
    window.history.replaceState(null, '', '/');
  });

  it('stays idle on an empty stored search', async () => {
    stubApi(api, { search: () => PAGE_OK });

    const result = await initialGetShows();

    expect(result).toEqual({ status: STATUS.IDLE });
    expect(api).not.toHaveBeenCalled();
    expect(store.getState().shows.result).toEqual(SENTINEL);
  });

  it('normalizes a query-less mirror on an idle stored selection', async () => {
    window.history.replaceState(null, '', '/?genre=Drama&page=2');
    stubApi(api, { search: () => PAGE_OK });

    const result = await initialGetShows();

    expect(result).toEqual({ status: STATUS.IDLE });
    expect(api).not.toHaveBeenCalled();
    expect(window.location.search).toBe('');
  });

  it('restores the stored selection: page, search and genre', async () => {
    store.dispatch(setShowsSelection(STORED_SELECTION));
    stubApi(api, { search: () => PAGE_OK, genres: () => GENRES_OK });

    const result = await initialGetShows();

    expect(searchCalls(api)).toHaveLength(1);
    expect(lastSearchCall(api)?.params.get('q')).toBe('office');
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Drama',
      page: 2,
    });
    expect(genresCalls(api)).toHaveLength(1);
    expect(genresCalls(api)[0]?.params.get('q')).toBe('office');
    expect(result).toEqual({ status: STATUS.SUCCESS, page: PAGE_OK });
    expect(store.getState().shows.result).toEqual(PAGE_OK);
    expect(selectGenres(store.getState())).toEqual(GENRES_OK.genres);
    expect(store.getState().shows.selection).toEqual(STORED_SELECTION);
  });

  it('on a request failure reports the message and stores it as the error', async () => {
    store.dispatch(setShowsSelection(STORED_SELECTION));
    stubApi(api, {
      search: () => {
        throw new Error('API request failed with status 500');
      },
    });

    const result = await initialGetShows();

    expect(result).toEqual({
      status: STATUS.ERROR,
      message: 'API request failed with status 500',
    });
    expect(store.getState().shows.result).toEqual(SENTINEL);
    expect(selectShowsError(store.getState())).toBe(
      'API request failed with status 500',
    );
  });
});
