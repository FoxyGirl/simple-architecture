import { describe, expect, it } from 'vitest';

import type { SearchPage, Show } from '~/types/show';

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
  it('is created with the shows, favorites, session, feature-flags, analytics, ticket-purchase and tickets entities only', () => {
    expect(Object.keys(store.getState()).sort()).toEqual([
      'analytics',
      'favorites',
      'featureFlags',
      'session',
      'shows',
      'ticketPurchase',
      'tickets',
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
    expect(store.getState().analytics).toEqual({
      users: [],
      selectedUserId: null,
      events: [],
      funnel: null,
      usersStatus: 'idle',
      eventsStatus: 'idle',
      funnelStatus: 'idle',
    });
    expect(store.getState().ticketPurchase).toEqual({
      draft: { show: null, hallId: null, showtimeId: null, seats: [] },
      cinemas: null,
      cinemasError: null,
      seatMaps: {},
      seatMapError: null,
    });
    expect(store.getState().tickets).toEqual({ tickets: null, error: null });
  });

  it('round-trips a search result through dispatch and the selectors', () => {
    store.dispatch(setShowsResult(result));

    expect(store.getState().shows.result).toEqual(result);
    expect(selectShows(store.getState())).toEqual(result.shows);
  });
});
