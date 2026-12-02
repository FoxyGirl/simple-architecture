import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ALL_GENRES, STATUS } from '~/constants';
import { requestJson } from '~/libs/apiClient';
import { abortShowsFetch } from '~/pages/HomePage/logic/tasks/fetchShowsPage';
import { store } from '~/store';
import { setShowsResult, setShowsSelection } from '~/store/shows';
import { lastSearchCall, searchSelection, stubApi } from '~/test/api-mock';

import { applyShowsGenre } from '../applyShowsGenre';

import { PAGE_OK, SENTINEL } from './helpers';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const STORED_SELECTION = { search: 'office', genre: 'Drama', page: 3 };

describe('applyShowsGenre Task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setShowsResult(SENTINEL));
    store.dispatch(setShowsSelection(STORED_SELECTION));
    stubApi(api, { search: () => PAGE_OK });
  });

  afterEach(() => {
    abortShowsFetch();
  });

  it('keeps the stored search, changes the genre and resets the page', async () => {
    const result = await applyShowsGenre('Comedy');

    expect(store.getState().shows.selection).toEqual({
      search: 'office',
      genre: 'Comedy',
      page: 1,
    });
    expect(lastSearchCall(api)?.params.get('q')).toBe('office');
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Comedy',
      page: 1,
    });
    expect(result).toEqual({ status: STATUS.SUCCESS, page: PAGE_OK });
    expect(store.getState().shows.result).toEqual(PAGE_OK);
  });

  it('maps "All genres" onto a request without the genre parameter', async () => {
    await applyShowsGenre(ALL_GENRES);

    expect(store.getState().shows.selection).toEqual({
      search: 'office',
      genre: ALL_GENRES,
      page: 1,
    });
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: undefined,
      page: 1,
    });
  });
});
