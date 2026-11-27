import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import {
  selectGenresError,
  selectShowsError,
  setShowsError,
  setShowsGenresError,
  setShowsResult,
  setShowsSelection,
} from '~/store/shows';
import { lastSearchCall, searchSelection, stubApi } from '~/test/api-mock';

import { applySearchState } from '../applySearchState';
import { abortShowsFetch } from '../fetchShowsPage';

import { PAGE_OK, SENTINEL } from './helpers';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const EMPTY_SELECTION = { search: '', genre: 'All genres', page: 1 };
const OFFICE = { search: 'office', genre: 'Comedy', page: 2 };

describe('applySearchState Task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setShowsResult(SENTINEL));
    store.dispatch(setShowsSelection(EMPTY_SELECTION));
  });

  afterEach(() => {
    abortShowsFetch();
  });

  it('stores the selection and loads the data it describes', async () => {
    stubApi(api, { search: () => PAGE_OK });

    const result = await applySearchState(OFFICE);

    expect(store.getState().shows.selection).toEqual(OFFICE);
    expect(lastSearchCall(api)?.params.get('q')).toBe('office');
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Comedy',
      page: 2,
    });
    expect(result).toEqual({ status: 'success', page: PAGE_OK });
    expect(store.getState().shows.result).toEqual(PAGE_OK);
  });

  it('stores the selection before the request starts', async () => {
    let selectionAtRequest: unknown;
    stubApi(api, {
      search: () => {
        selectionAtRequest = store.getState().shows.selection;

        return PAGE_OK;
      },
    });

    await applySearchState(OFFICE);

    expect(selectionAtRequest).toEqual(OFFICE);
  });

  it('stores an idle selection, aborts and clears both failure regions', async () => {
    store.dispatch(setShowsError('older failure'));
    store.dispatch(setShowsGenresError('older genres failure'));
    stubApi(api, { search: () => PAGE_OK });

    const result = await applySearchState(EMPTY_SELECTION);

    expect(result).toEqual({ status: 'idle' });
    expect(store.getState().shows.selection).toEqual(EMPTY_SELECTION);
    expect(store.getState().shows.result).toEqual(SENTINEL);
    expect(selectShowsError(store.getState())).toBeNull();
    expect(selectGenresError(store.getState())).toBeNull();
    expect(api).not.toHaveBeenCalled();
  });
});
