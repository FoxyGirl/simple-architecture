import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import { replaceFavoritesSelection } from '~/store/favorites';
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

  it('loads the list page the Entity carries on mount', async () => {
    store.dispatch(replaceFavoritesSelection({ page: 2 }));
    await mountFavorites('Show Four');

    expect(lastPageRequest()).toBe(2);
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  });

  it('corrects a stored page beyond the fetched total to the last page', async () => {
    // The stored page goes out first: the total is unknown until the answer
    // lands, and only then does the fetched total repair the selection.
    store.dispatch(replaceFavoritesSelection({ page: 9 }));
    await mountFavorites('Show Four');

    expect(favoritesPageRequests(api)[0]).toBe(9);
    await screen.findByText('Page 2 of 2');
    await vi.waitFor(() => expect(lastPageRequest()).toBe(2));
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
