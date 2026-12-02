import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { store } from '~/store';
import { setFeatureFlags } from '~/store/featureFlags';
import { clearSession } from '~/store/session';
import { stubAdminApi } from '~/test/admin-api-mock';
import type { AuthSession } from '~/types';

import {
  adminHeading,
  location,
  renderAt,
  signInHeading,
} from './routesHarness';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('App admin route guard', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearSession());
    store.dispatch(setFeatureFlags({}));
  });

  afterEach(cleanup);

  it('redirects a signed-out admin panel deep link to the sign-in page', async () => {
    stubAdminApi(api, {
      authMe: () => {
        throw new ApiError('Authentication required', 401);
      },
    });

    renderAt('/admin-panel');

    await waitFor(() => expect(location()).toBe('/login'));
    expect(signInHeading()).toBeVisible();
    expect(adminHeading()).not.toBeInTheDocument();
  });

  it('returns a signed-out admin deep link to the admin page after sign-in', async () => {
    stubAdminApi(api, {
      authMe: () => {
        throw new ApiError('Authentication required', 401);
      },
      login: () => ({ email: 'ada@example.com' }),
      featureFlags: () => ({ isNeonCardsEnabled: true }),
    });

    renderAt('/admin-panel');

    await waitFor(() => expect(location()).toBe('/login'));
    expect(signInHeading()).toBeVisible();

    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => expect(location()).toBe('/admin-panel'));
    expect(
      await screen.findByRole('heading', { name: 'Feature flags' }),
    ).toBeVisible();
  });

  it('renders the admin page for a signed-in deep link', async () => {
    stubAdminApi(api, {
      authMe: () => ({ email: 'ada@example.com' }),
      featureFlags: () => ({ isNeonCardsEnabled: true }),
    });

    renderAt('/admin-panel');

    expect(
      await screen.findByRole('heading', { name: 'Feature flags' }),
    ).toBeVisible();
    expect(location()).toBe('/admin-panel');
  });

  it('does not decide the admin route before the boot restore settles', async () => {
    let resolve!: (session: AuthSession) => void;
    const pending = new Promise<AuthSession>((resolveSession) => {
      resolve = resolveSession;
    });
    stubAdminApi(api, {
      authMe: () => pending,
      featureFlags: () => ({ isNeonCardsEnabled: true }),
    });

    renderAt('/admin-panel');

    await waitFor(() => expect(location()).toBe('/admin-panel'));
    expect(adminHeading()).not.toBeInTheDocument();
    expect(signInHeading()).not.toBeInTheDocument();

    await act(async () => resolve({ email: 'ada@example.com' }));

    expect(
      await screen.findByRole('heading', { name: 'Feature flags' }),
    ).toBeVisible();
    expect(location()).toBe('/admin-panel');
  });
});
