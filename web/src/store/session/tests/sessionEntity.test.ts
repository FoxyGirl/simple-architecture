import { beforeEach, describe, expect, it } from 'vitest';

import {
  clearSession,
  replaceSession,
  selectIsAuthenticated,
  selectSessionEmail,
  store,
} from '~/store';
import {
  clearFavorites,
  replaceFavoritesListSnapshot,
  replaceFavoritesSelection,
  replaceFavoritesSummary,
  selectFavoriteIds,
  selectFavoritesCount,
  selectFavoriteShows,
  selectFavoritesTotalCount,
  setPendingToggleIds,
} from '~/store/favorites';
import type { Show } from '~/types';

const show = (id: number): Show => ({ id, name: `Show ${id}` }) as Show;

const EMPTY_FAVORITES = {
  selection: { page: 1 },
  ids: [],
  pendingToggleIds: [],
  shows: null,
  totalCount: 0,
};

describe('session entity', () => {
  beforeEach(() => {
    store.dispatch(clearSession());
    store.dispatch(clearFavorites());
  });

  it('starts signed out', () => {
    expect(selectSessionEmail(store.getState())).toBeNull();
    expect(selectIsAuthenticated(store.getState())).toBe(false);
  });

  it('replaceSession stores the backend email verbatim', () => {
    store.dispatch(replaceSession({ email: 'ada@example.com' }));

    expect(selectSessionEmail(store.getState())).toBe('ada@example.com');
    expect(selectIsAuthenticated(store.getState())).toBe(true);

    store.dispatch(replaceSession({ email: null }));

    expect(selectIsAuthenticated(store.getState())).toBe(false);
  });

  it('clearSession returns to the signed-out state', () => {
    store.dispatch(replaceSession({ email: 'ada@example.com' }));

    store.dispatch(clearSession());

    expect(selectSessionEmail(store.getState())).toBeNull();
    expect(selectIsAuthenticated(store.getState())).toBe(false);
  });

  it('clearFavorites resets the selection, ids, pending ids, shows and total count', () => {
    store.dispatch(replaceFavoritesSummary({ count: 2, ids: [7, 3] }));
    store.dispatch(
      replaceFavoritesListSnapshot({ shows: [show(7)], totalCount: 2 }),
    );
    store.dispatch(setPendingToggleIds([9]));
    store.dispatch(replaceFavoritesSelection({ page: 3 }));

    store.dispatch(clearFavorites());

    expect(store.getState().favorites).toEqual(EMPTY_FAVORITES);
    expect(selectFavoriteIds(store.getState())).toEqual([]);
    expect(selectFavoritesCount(store.getState())).toBe(0);
    expect(selectFavoriteShows(store.getState())).toBeNull();
    expect(selectFavoritesTotalCount(store.getState())).toBe(0);
  });
});
