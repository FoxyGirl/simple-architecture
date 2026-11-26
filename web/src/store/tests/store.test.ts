import { describe, expect, it } from 'vitest';

import type { SearchPage, Show } from '~/types';

import { replaceSearchResult, selectShows, store } from '..';

const result: SearchPage = {
  shows: [{ id: 1, name: 'Show One', genres: ['Drama'] } as Show],
  page: 1,
  pageCount: 2,
  totalCount: 4,
  genres: ['Comedy', 'Drama'],
};

// Plain store smoke — no React involved.
describe('store', () => {
  it('is created with the search, shows, favorites and session entities only', () => {
    expect(Object.keys(store.getState()).sort()).toEqual([
      'favorites',
      'search',
      'session',
      'shows',
    ]);
    expect(store.getState().search).toEqual({
      search: '',
      genre: 'All genres',
      page: 1,
    });
    expect(store.getState().shows).toEqual({
      shows: [],
      page: 1,
      pageCount: 1,
      totalCount: 0,
      genres: [],
    });
    expect(store.getState().session).toEqual({ email: null });
  });

  it('round-trips a search result through dispatch and the selectors', () => {
    store.dispatch(replaceSearchResult(result));

    expect(store.getState().shows).toEqual(result);
    expect(selectShows(store.getState())).toEqual(result.shows);
  });
});
