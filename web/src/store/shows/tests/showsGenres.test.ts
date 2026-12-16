import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it } from 'vitest';

import type { SearchPage, Show } from '~/types/show';

import { analyticsReducer } from '../../analytics';
import { favoritesReducer } from '../../favorites';
import { featureFlagsReducer } from '../../featureFlags';
import { sessionReducer } from '../../session';
import { ticketPurchaseReducer } from '../../ticketPurchase';
import { ticketsReducer } from '../../tickets';
import {
  setShowsGenres,
  setShowsGenresError,
  setShowsResult,
  selectGenres,
  selectGenresError,
  selectShowsError,
  showsReducer,
} from '..';

const show = (id: number, name: string): Show =>
  ({ id, name, genres: ['Drama'] }) as Show;

const result: SearchPage = {
  shows: [show(1, 'Show One')],
  page: 2,
  pageCount: 3,
  totalCount: 7,
};

const genres = ['Comedy', 'Drama'];

// The genres region belongs to the query alone: this suite pins that result
// runs never replace it and that its failure stays in its own region.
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

describe('shows genres region', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('stores the fetched genres of the query verbatim', () => {
    store.dispatch(setShowsGenres(genres));

    expect(selectGenres(store.getState())).toEqual(genres);
  });

  it('leaves the genres untouched when a result lands', () => {
    store.dispatch(setShowsGenres(genres));
    const stored = selectGenres(store.getState());

    store.dispatch(setShowsResult(result));

    // A genre/page selection replaces the result only: the chips keep the
    // very list — and the very reference — the query fetched.
    expect(selectGenres(store.getState())).toEqual(genres);
    expect(selectGenres(store.getState())).toBe(stored);
  });

  it('keeps the genres failure in its own region', () => {
    store.dispatch(setShowsGenresError('genres offline'));

    expect(selectGenresError(store.getState())).toBe('genres offline');
    expect(selectShowsError(store.getState())).toBeNull();

    // The shows run of the same query settling clears only its own error.
    store.dispatch(setShowsResult(result));

    expect(selectGenresError(store.getState())).toBe('genres offline');
  });

  it('a fresh genre list clears the previous genres failure', () => {
    store.dispatch(setShowsGenresError('genres offline'));
    store.dispatch(setShowsGenres(genres));

    expect(selectGenresError(store.getState())).toBeNull();
  });
});
