import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearFavorites } from '~/store/favorites';
import { clearSession } from '~/store/session';

import type { AuthSession } from '~/types/auth';

import { stubApi } from '~/test/api-mock';
import {
  favoritesHeading,
  homeHeading,
  location,
  renderAt,
  signInHeading,
} from './routesHarness';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const emptyPage = { shows: [], page: 1, pageCount: 1, totalCount: 0 };

describe('Routes favorites route guard', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearSession());
    store.dispatch(clearFavorites());
  });

  afterEach(cleanup);

  it('redirects a signed-out favorites deep link to the home page', async () => {
    stubApi(api, {
      authMe: () => {
        throw new ApiError('Authentication required', 401);
      },
    });

    renderAt('/favorites');

    await waitFor(() => expect(location()).toBe('/'));
    expect(homeHeading()).toBeVisible();
    expect(favoritesHeading()).not.toBeInTheDocument();
    expect(signInHeading()).not.toBeInTheDocument();
  });

  it('renders the favorites page for a signed-in deep link', async () => {
    stubApi(api, {
      authMe: () => ({ email: 'ada@example.com' }),
      favoritesPage: () => emptyPage,
    });

    renderAt('/favorites');

    expect(
      await screen.findByRole('heading', { name: 'Favorites' }),
    ).toBeVisible();
    expect(location()).toBe('/favorites');
  });

  it('does not decide the favorites route before the boot restore settles', async () => {
    let resolve!: (session: AuthSession) => void;
    const pending = new Promise<AuthSession>((resolveSession) => {
      resolve = resolveSession;
    });
    stubApi(api, {
      authMe: () => pending,
      favoritesPage: () => emptyPage,
    });

    renderAt('/favorites');

    await waitFor(() => expect(location()).toBe('/favorites'));
    expect(homeHeading()).not.toBeInTheDocument();
    expect(favoritesHeading()).not.toBeInTheDocument();

    await act(async () => resolve({ email: 'ada@example.com' }));

    expect(
      await screen.findByRole('heading', { name: 'Favorites' }),
    ).toBeVisible();
    expect(location()).toBe('/favorites');
  });
});
