import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/libs/apiClient';
import { abortShowsFetch } from '~/pages/HomePage/logic/tasks/fetchShowsPage';
import { store } from '~/store';
import { setShowsResult, setShowsSelection } from '~/store/shows';
import { lastSearchCall, searchSelection, stubApi } from '~/test/api-mock';

import { applyShowsPage } from '../applyShowsPage';

import { PAGE_OK, SENTINEL } from './helpers';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const STORED_SELECTION = { search: 'office', genre: 'Drama', page: 1 };

describe('applyShowsPage Task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setShowsResult(SENTINEL));
    store.dispatch(setShowsSelection(STORED_SELECTION));
    stubApi(api, { search: () => PAGE_OK });
  });

  afterEach(() => {
    abortShowsFetch();
  });

  it('keeps the stored search and genre and changes only the page', async () => {
    const result = await applyShowsPage(3);

    expect(store.getState().shows.selection).toEqual({
      search: 'office',
      genre: 'Drama',
      page: 3,
    });
    expect(lastSearchCall(api)?.params.get('q')).toBe('office');
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Drama',
      page: 3,
    });
    expect(result).toEqual({ status: STATUS.SUCCESS, page: PAGE_OK });
    expect(store.getState().shows.result).toEqual(PAGE_OK);
  });

  it('reads the selection the store holds at the call moment', async () => {
    store.dispatch(setShowsSelection({ ...STORED_SELECTION, genre: 'Comedy' }));

    await applyShowsPage(2);

    expect(store.getState().shows.selection).toEqual({
      search: 'office',
      genre: 'Comedy',
      page: 2,
    });
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Comedy',
      page: 2,
    });
  });
});
