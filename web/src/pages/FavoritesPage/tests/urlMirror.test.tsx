import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import { setFavoritesSelection } from '~/store/favorites';

import {
  button,
  createFavoritesBackend,
  heading,
  mountFavorites,
  resetFavorites,
} from './favoritesHarness';
import { stubFavoritesApi } from './stubFavoritesApi';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const backend = createFavoritesBackend();

const pushState = vi.spyOn(window.history, 'pushState');

// The URL mirror of the applied favorites page belongs to the page: an
// effect in the FavoritesPage presenter rewrites the query string after
// every selection change — no history entry is created and nothing
// navigates, the address bar follows the store, never the other way round.
describe('FavoritesPage URL mirror effect', () => {
  beforeEach(() => {
    resetFavorites(backend);
    api.mockReset();
    pushState.mockClear();
    stubFavoritesApi(api, backend);
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('mirrors the first page as the bare path on mount', async () => {
    await mountFavorites();

    expect(window.location.pathname).toBe('/favorites');
    expect(window.location.search).toBe('');
  });

  it('mirrors the stored selection page the mount reopens', async () => {
    store.dispatch(setFavoritesSelection({ page: 2 }));

    await mountFavorites('Show Four');

    expect(window.location.search).toBe('?page=2');
  });

  it('follows a stored page beyond the last to the served page', async () => {
    store.dispatch(setFavoritesSelection({ page: 9 }));

    await mountFavorites('Show Four');

    expect(window.location.search).toBe('?page=2');
  });

  it('mirrors pagination in place and never pushes a history entry', async () => {
    await mountFavorites();

    fireEvent.click(button('Next page'));
    await heading('Show Four');
    expect(window.location.search).toBe('?page=2');

    fireEvent.click(button('Previous page'));
    await heading('Show One');
    expect(window.location.search).toBe('');
    expect(pushState).not.toHaveBeenCalled();
  });
});
