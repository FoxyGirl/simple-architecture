import { afterEach, describe, expect, it, vi } from 'vitest';

import { IDLE_SEARCH_STATE } from '~/utils/search-state/idleSearchState';

const IDLE_SELECTIONS = {
  shows: { ...IDLE_SEARCH_STATE },
  favorites: { page: 1 },
};

// The store hydrates itself at module evaluation, so every boot needs a fresh
// module instance under the URL the test describes.
const bootFrom = async (url: string) => {
  window.history.replaceState(null, '', url);
  vi.resetModules();

  const { store } = await import('~/store');

  return {
    shows: store.getState().shows.selection,
    favorites: store.getState().favorites.selection,
  };
};

describe('store boot hydration from the URL mirror', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('hydrates the HomePage selection from the query string', async () => {
    expect(await bootFrom('/?q=office&genre=Drama&page=2')).toEqual({
      shows: { search: 'office', genre: 'Drama', page: 2 },
      favorites: { page: 1 },
    });
  });

  it('hydrates the favorites page from the query string', async () => {
    expect(await bootFrom('/favorites?page=3')).toEqual({
      shows: { ...IDLE_SEARCH_STATE },
      favorites: { page: 3 },
    });
  });

  it('starts both selections idle on a bare URL', async () => {
    expect(await bootFrom('/')).toEqual(IDLE_SELECTIONS);
  });

  it('ignores the shows query on the favorites route', async () => {
    expect(await bootFrom('/favorites?q=office&page=2')).toEqual({
      shows: { ...IDLE_SEARCH_STATE },
      favorites: { page: 2 },
    });
  });

  it('normalizes invalid mirrored values to the defaults', async () => {
    expect(await bootFrom('/?q=&genre=Drama&page=abc')).toEqual(
      IDLE_SELECTIONS,
    );
    expect(await bootFrom('/favorites?page=abc')).toEqual(IDLE_SELECTIONS);
  });
});
