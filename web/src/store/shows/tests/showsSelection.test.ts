import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it } from 'vitest';

import type { SearchPage } from '~/types/show';

import { analyticsReducer } from '../../analytics';
import { favoritesReducer } from '../../favorites';
import { featureFlagsReducer } from '../../featureFlags';
import { sessionReducer } from '../../session';
import { ticketPurchaseReducer } from '../../ticketPurchase';
import { ticketsReducer } from '../../tickets';
import {
  setShowsResult,
  setShowsSelection,
  selectSearchGenre,
  selectSearchQuery,
  selectSearchState,
  selectSelectedPage,
  showsReducer,
} from '..';

const createTestStore = () =>
  configureStore({
    reducer: {
      shows: showsReducer,
      favorites: favoritesReducer,
      featureFlags: featureFlagsReducer,
      session: sessionReducer,
      analytics: analyticsReducer,
      ticketPurchase: ticketPurchaseReducer,
      tickets: ticketsReducer,
    },
  });

const selection = { search: 'world', genre: 'Drama', page: 2 };

const result: SearchPage = {
  shows: [],
  page: 3,
  pageCount: 5,
  totalCount: 11,
};

describe('shows initial selection', () => {
  it('starts from the idle defaults', () => {
    expect(showsReducer(undefined, { type: 'init' }).selection).toEqual({
      search: '',
      genre: 'All genres',
      page: 1,
    });
  });
});

describe('shows selection region', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('replaces the whole selection on every write', () => {
    store.dispatch(setShowsSelection(selection));
    expect(store.getState().shows.selection).toEqual(selection);

    store.dispatch(
      setShowsSelection({ search: 'friends', genre: 'All genres', page: 1 }),
    );
    expect(store.getState().shows.selection).toEqual({
      search: 'friends',
      genre: 'All genres',
      page: 1,
    });
  });

  it('exposes the selection through selectors', () => {
    store.dispatch(setShowsSelection(selection));
    const state = store.getState();

    expect(selectSearchState(state)).toEqual(selection);
    expect(selectSearchQuery(state)).toBe('world');
    expect(selectSearchGenre(state)).toBe('Drama');
    expect(selectSelectedPage(state)).toBe(2);
  });

  it('leaves the result untouched when the selection changes', () => {
    store.dispatch(setShowsResult(result));
    store.dispatch(setShowsSelection(selection));

    expect(store.getState().shows.result).toEqual(result);
  });
});
