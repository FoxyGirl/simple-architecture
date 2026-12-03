import { describe, expect, it } from 'vitest';

import type { SearchPage, Show } from '~/types';

import { store } from '..';
import { setShowsResult, selectShows } from '../shows';

const result: SearchPage = {
  shows: [{ id: 1, name: 'Show One', genres: ['Drama'] } as Show],
  page: 1,
  pageCount: 2,
  totalCount: 4,
};

// Plain store smoke — no React involved.
describe('store', () => {
  it('is created with the shows, favorites, session and feature-flags entities only', () => {
    expect(Object.keys(store.getState()).sort()).toEqual([
      'favorites',
      'featureFlags',
      'session',
      'shows',
    ]);
    expect(store.getState().shows).toEqual({
      selection: { search: '', genre: 'All genres', page: 1 },
      result: { shows: [], page: 1, pageCount: 1, totalCount: 0 },
      genres: [],
      error: null,
      genresError: null,
    });
    expect(store.getState().session).toEqual({ email: null });
    expect(store.getState().featureFlags).toEqual({ flags: null });
  });

  it('round-trips a search result through dispatch and the selectors', () => {
    store.dispatch(setShowsResult(result));

    expect(store.getState().shows.result).toEqual(result);
    expect(selectShows(store.getState())).toEqual(result.shows);
  });
});
