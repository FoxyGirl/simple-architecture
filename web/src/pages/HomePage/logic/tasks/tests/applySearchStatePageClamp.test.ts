import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import { setShowsResult, setShowsSelection } from '~/store/shows';
import { lastSearchCall, searchSelection, stubApi } from '~/test/api-mock';

import { applySearchState } from '../applySearchState';
import { abortShowsFetch } from '../fetchShowsPage';
import { abortGenresFetch } from '../fetchGenres';

import { PAGE_OK, SENTINEL } from './helpers';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const EMPTY_SELECTION = { search: '', genre: 'All genres', page: 1 };
// PAGE_OK serves page 2; the selection below describes a page beyond the
// last, like a hand-edited or stale URL mirror hydrates into the store.
const BEYOND_LAST = { search: 'office', genre: 'Comedy', page: 9 };

describe('applySearchState served-page correction', () => {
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

  it('follows the served page when the selection is beyond the last', async () => {
    stubApi(api, { search: () => PAGE_OK });

    const result = await applySearchState(BEYOND_LAST);

    // The request goes out with the mirrored page; the backend serves the
    // clamped one.
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Comedy',
      page: 9,
    });
    expect(result).toEqual({ status: STATUS.SUCCESS, page: PAGE_OK });
    // The selection and its mirror follow the page actually served.
    expect(store.getState().shows.selection).toEqual({
      search: 'office',
      genre: 'Comedy',
      page: 2,
    });
    expect(window.location.search).toBe('?q=office&genre=Comedy&page=2');
  });

  it('keeps selection and mirror when the served page matches', async () => {
    stubApi(api, { search: () => PAGE_OK });

    await applySearchState({ search: 'office', genre: 'Comedy', page: 2 });

    expect(store.getState().shows.selection).toEqual({
      search: 'office',
      genre: 'Comedy',
      page: 2,
    });
    expect(window.location.search).toBe('?q=office&genre=Comedy&page=2');
  });

  it('leaves the selection untouched when the run fails', async () => {
    stubApi(api, {
      search: () => {
        throw new Error('offline');
      },
    });

    const result = await applySearchState(BEYOND_LAST);

    expect(result).toEqual({ status: STATUS.ERROR, message: 'offline' });
    expect(store.getState().shows.selection).toEqual(BEYOND_LAST);
    expect(window.location.search).toBe('?q=office&genre=Comedy&page=9');
  });
});
