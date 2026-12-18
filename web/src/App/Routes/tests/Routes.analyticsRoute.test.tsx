import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearSession } from '~/store/session';

import { stubAnalyticsApi } from '~/test/analytics-api-mock';
import {
  analyticsHeading,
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

// The `/analytics` guard matrix (PRD 015): guests leave for the sign-in page
// with a return to the viewer, signed-in non-viewers land on Home, and only
// emails containing `admin` in any case render the page.
describe('Routes analytics route guard', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('redirects a signed-out viewer deep link to the sign-in page', async () => {
    stubAnalyticsApi(api, {
      authMe: () => {
        throw new ApiError('Authentication required', 401);
      },
    });

    renderAt('/analytics');

    await waitFor(() => expect(location()).toBe('/login'));
    expect(signInHeading()).toBeVisible();
    expect(analyticsHeading()).not.toBeInTheDocument();
  });

  it('returns a signed-out viewer deep link to /analytics after sign-in', async () => {
    stubAnalyticsApi(api, {
      authMe: () => {
        throw new ApiError('Authentication required', 401);
      },
      login: () => ({ email: 'admin@test.dev' }),
    });

    renderAt('/analytics');

    await waitFor(() => expect(location()).toBe('/login'));
    expect(signInHeading()).toBeVisible();

    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'admin@test.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => expect(location()).toBe('/analytics'));
    expect(
      await screen.findByRole('heading', { name: 'Analytics' }),
    ).toBeVisible();
  });

  it('redirects a signed-in non-viewer to Home', async () => {
    stubAnalyticsApi(api, { authMe: () => ({ email: 'user@test.dev' }) });

    renderAt('/analytics');

    await waitFor(() => expect(location()).toBe('/'));
    expect(homeHeading()).toBeVisible();
    expect(analyticsHeading()).not.toBeInTheDocument();
  });

  it('renders the viewer for a signed-in admin email', async () => {
    stubAnalyticsApi(api, { authMe: () => ({ email: 'admin@test.dev' }) });

    renderAt('/analytics');

    expect(
      await screen.findByRole('heading', { name: 'Analytics' }),
    ).toBeVisible();
    expect(location()).toBe('/analytics');
  });

  it('renders the viewer for a mixed-case admin email', async () => {
    stubAnalyticsApi(api, { authMe: () => ({ email: 'TeAm.AdMin@test.dev' }) });

    renderAt('/analytics');

    expect(
      await screen.findByRole('heading', { name: 'Analytics' }),
    ).toBeVisible();
    expect(location()).toBe('/analytics');
  });
});
