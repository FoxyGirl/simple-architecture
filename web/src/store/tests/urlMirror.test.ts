import { afterEach, describe, expect, it, vi } from 'vitest';

import { ALL_GENRES } from '~/constants';
import { IDLE_SEARCH_STATE } from '~/utils';

const replaceState = vi.spyOn(window.history, 'replaceState');
const pushState = vi.spyOn(window.history, 'pushState');

// The store hydrates itself and starts the URL mirror at module evaluation,
// so every boot needs a fresh module instance under the URL the test
// describes. The spies are cleared after the boot URL is set, so they only
// ever count what the store itself wrote.
const bootFrom = async (url: string) => {
  window.history.replaceState(null, '', url);
  replaceState.mockClear();
  pushState.mockClear();
  vi.resetModules();

  const { store } = await import('~/store');
  const { setShowsSelection } = await import('~/store/shows');
  const { clearFavorites, setFavoritesSelection } =
    await import('~/store/favorites');

  return { store, setShowsSelection, setFavoritesSelection, clearFavorites };
};

describe('store URL mirror listener', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('never rewrites the URL it was born from during boot hydration', async () => {
    await bootFrom('/?q=office&genre=Drama&page=2');

    expect(replaceState).not.toHaveBeenCalled();
    expect(window.location.search).toBe('?q=office&genre=Drama&page=2');
  });

  it('mirrors a shows selection change into the query string', async () => {
    const { store, setShowsSelection } = await bootFrom('/');

    store.dispatch(
      setShowsSelection({ search: 'office', genre: 'Comedy', page: 2 }),
    );

    expect(window.location.search).toBe('?q=office&genre=Comedy&page=2');
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(pushState).not.toHaveBeenCalled();
  });

  it('mirrors the idle shows selection as the bare pathname', async () => {
    const { store, setShowsSelection } = await bootFrom('/?q=office');

    store.dispatch(setShowsSelection({ ...IDLE_SEARCH_STATE }));

    expect(window.location.search).toBe('');
    expect(store.getState().shows.selection.genre).toBe(ALL_GENRES);
  });

  it('ignores a shows selection change off the home route', async () => {
    const { store, setShowsSelection } = await bootFrom('/favorites?page=2');

    store.dispatch(
      setShowsSelection({ search: 'office', genre: 'Comedy', page: 2 }),
    );

    expect(replaceState).not.toHaveBeenCalled();
    expect(window.location.href).toContain('/favorites?page=2');
  });

  it('mirrors a favorites selection change into the query string', async () => {
    const { store, setFavoritesSelection } = await bootFrom('/favorites');

    store.dispatch(setFavoritesSelection({ page: 3 }));

    expect(window.location.search).toBe('?page=3');
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(pushState).not.toHaveBeenCalled();
  });

  it('ignores a favorites selection change off the favorites route', async () => {
    const { store, setFavoritesSelection } = await bootFrom('/?q=office');

    store.dispatch(setFavoritesSelection({ page: 3 }));

    expect(replaceState).not.toHaveBeenCalled();
    expect(window.location.search).toBe('?q=office');
  });

  it('never mirrors the favorites reset of a user switch', async () => {
    const { store, clearFavorites } = await bootFrom('/favorites?page=3');

    store.dispatch(clearFavorites());

    // The Entity is back on the first page, but the reset runs on the auth
    // routes, which own no mirror — the URL stays exactly as it was.
    expect(store.getState().favorites.selection).toEqual({ page: 1 });
    expect(replaceState).not.toHaveBeenCalled();
    expect(window.location.search).toBe('?page=3');
  });
});
