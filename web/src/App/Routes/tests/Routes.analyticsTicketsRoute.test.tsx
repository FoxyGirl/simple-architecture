import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearSession } from '~/store/session';

import { stubAnalyticsApi } from '~/test/analytics-api-mock';
import {
  analyticsTicketsHeading,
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

// The `/analytics/tickets` guard matrix mirrors `/analytics`: guests leave for
// the sign-in page with a return to the funnel, signed-in non-viewers land on
// Home, and only viewer emails render the page.
describe('Routes analytics tickets route guard', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('returns a signed-out deep link to /analytics/tickets after sign-in', async () => {
    stubAnalyticsApi(api, {
      authMe: () => {
        throw new ApiError('Authentication required', 401);
      },
      login: () => ({ email: 'admin@test.dev' }),
    });

    renderAt('/analytics/tickets');

    await waitFor(() => expect(location()).toBe('/login'));
    expect(signInHeading()).toBeVisible();
    expect(analyticsTicketsHeading()).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'admin@test.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => expect(location()).toBe('/analytics/tickets'));
    expect(
      await screen.findByRole('heading', { name: 'Tickets Analytics' }),
    ).toBeVisible();
  });

  it('redirects a signed-in non-viewer to Home', async () => {
    stubAnalyticsApi(api, { authMe: () => ({ email: 'user@test.dev' }) });

    renderAt('/analytics/tickets');

    await waitFor(() => expect(location()).toBe('/'));
    expect(homeHeading()).toBeVisible();
    expect(analyticsTicketsHeading()).not.toBeInTheDocument();
  });

  it('renders the funnel page for a viewer email', async () => {
    stubAnalyticsApi(api, { authMe: () => ({ email: 'admin@test.dev' }) });

    renderAt('/analytics/tickets');

    expect(
      await screen.findByRole('heading', { name: 'Tickets Analytics' }),
    ).toBeVisible();
    expect(location()).toBe('/analytics/tickets');
  });
});
