import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it } from 'vitest';

import type { SearchPage, Show } from '~/types';

import { favoritesReducer } from '../../favorites';
import { sessionReducer } from '../../session';
import {
  setShowsError,
  setShowsResult,
  selectGenres,
  selectPage,
  selectPageCount,
  selectShows,
  selectShowsError,
  selectTotalCount,
  showsReducer,
} from '..';

const show = (id: number, name: string): Show =>
  ({ id, name, genres: ['Drama'] }) as Show;

const result: SearchPage = {
  shows: [show(1, 'Show One'), show(2, 'Show Two')],
  page: 2,
  pageCount: 3,
  totalCount: 7,
  genres: ['Comedy', 'Drama'],
};

// A store owning the shows entity: the Entity is independent of any other
// module, so its suite exercises it in isolation. The favorites and session
// reducers are mounted only because the RootState selectors are typed against
// the whole store shape.
const createTestStore = () =>
  configureStore({
    reducer: {
      shows: showsReducer,
      favorites: favoritesReducer,
      session: sessionReducer,
    },
  });

describe('shows entity', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('starts with an empty result, no error and the boot selection', () => {
    expect(store.getState().shows).toEqual({
      selection: { search: '', genre: 'All genres', page: 1 },
      result: { shows: [], page: 1, pageCount: 1, totalCount: 0, genres: [] },
      error: null,
    });
  });

  it('keeps the selection, the result and the error as separate regions', () => {
    store.dispatch(setShowsResult(result));

    expect(Object.keys(store.getState().shows).sort()).toEqual([
      'error',
      'result',
      'selection',
    ]);
    expect(Object.keys(store.getState().shows.result).sort()).toEqual([
      'genres',
      'page',
      'pageCount',
      'shows',
      'totalCount',
    ]);
  });

  it('stores a fetched search result verbatim', () => {
    store.dispatch(setShowsResult(result));

    expect(store.getState().shows.result).toEqual(result);
  });

  it('leaves the selection untouched when a result lands', () => {
    const selection = store.getState().shows.selection;

    store.dispatch(setShowsResult(result));

    expect(store.getState().shows.selection).toBe(selection);
  });

  it('exposes the result through selectors', () => {
    store.dispatch(setShowsResult(result));
    const state = store.getState();

    expect(selectShows(state)).toEqual(result.shows);
    expect(selectPage(state)).toBe(2);
    expect(selectPageCount(state)).toBe(3);
    expect(selectTotalCount(state)).toBe(7);
    expect(selectGenres(state)).toEqual(['Comedy', 'Drama']);
  });

  it('stores the last failure message and exposes it through a selector', () => {
    store.dispatch(setShowsError('offline'));

    expect(store.getState().shows.error).toBe('offline');
    expect(selectShowsError(store.getState())).toBe('offline');
  });

  it('a fresh result clears the previous failure', () => {
    store.dispatch(setShowsError('offline'));
    store.dispatch(setShowsResult(result));

    expect(selectShowsError(store.getState())).toBeNull();
  });
});
