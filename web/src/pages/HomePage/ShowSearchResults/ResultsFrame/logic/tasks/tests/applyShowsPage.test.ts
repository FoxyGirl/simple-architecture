import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/api/request';
import { abortShowsFetch } from '~/pages/HomePage/logic/tasks/fetchShowsPage';
import { store } from '~/store';
import { setShowsResult, setShowsSelection } from '~/store/shows';
import { lastSearchCall, searchSelection, stubApi } from '~/test/api-mock';

import { applyShowsPage } from '../applyShowsPage';

import { PAGE_OK, SENTINEL } from './helpers';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const STORED_SELECTION = { search: 'office', genre: 'Drama', page: 1 };

describe('applyShowsPage Task', () => {
  beforeEach(() => {
    api.mockReset();
    window.history.replaceState(null, '', '/');
    store.dispatch(setShowsResult(SENTINEL));
    store.dispatch(setShowsSelection(STORED_SELECTION));
    stubApi(api, { search: () => PAGE_OK });
  });

  afterEach(() => {
    abortShowsFetch();
    window.history.replaceState(null, '', '/');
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

  it('mirrors the applied selection into the URL', async () => {
    await applyShowsPage(3);

    expect(window.location.search).toBe('?q=office&genre=Drama&page=3');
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
