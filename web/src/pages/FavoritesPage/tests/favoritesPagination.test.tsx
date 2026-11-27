import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import { setFavoritesSelection } from '~/store/favorites';
import { favoritesPageRequests } from '~/test/api-mock';

import {
  button,
  createFavoritesBackend,
  location,
  mountFavorites,
  resetFavorites,
} from './favoritesHarness';
import { stubFavoritesApi } from './stubFavoritesApi';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const backend = createFavoritesBackend();

const lastPageRequest = () => favoritesPageRequests(api).slice(-1)[0];

describe('FavoritesPage pagination', () => {
  beforeEach(() => {
    resetFavorites(backend);
    api.mockReset();
    stubFavoritesApi(api, backend);
  });

  it('loads the first page on mount, replacing a stored selection', async () => {
    store.dispatch(setFavoritesSelection({ page: 2 }));
    await mountFavorites('Show One');

    expect(favoritesPageRequests(api)).toEqual([1]);
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
  });

  it('resets a stored page beyond the fetched total to the first page', async () => {
    store.dispatch(setFavoritesSelection({ page: 9 }));
    await mountFavorites('Show One');

    expect(favoritesPageRequests(api)).toEqual([1]);
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
  });

  it('page changes load the new page', async () => {
    await mountFavorites();

    fireEvent.click(button('Next page'));
    await screen.findByRole('heading', { name: 'Show Four' });
    expect(lastPageRequest()).toBe(2);

    fireEvent.click(button('Previous page'));
    await screen.findByRole('heading', { name: 'Show One' });
    expect(lastPageRequest()).toBe(1);
  });

  it('Back to Home returns to the bare Home', async () => {
    await mountFavorites('Show One');

    fireEvent.click(button('Back to Home'));

    expect(
      await screen.findByRole('heading', { name: 'Home stub' }),
    ).toBeTruthy();
    expect(location()).toBe('/');
  });
});
