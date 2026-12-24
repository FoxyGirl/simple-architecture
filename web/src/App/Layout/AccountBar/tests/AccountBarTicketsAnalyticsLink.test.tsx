import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useFeatureFlag } from '~/libs/featureFlags';

import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';

import { location, renderBar } from './accountBarHarness';

vi.mock('~/libs/featureFlags', () => ({
  useFeatureFlag: vi.fn(() => true),
}));

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const canBuyTicket = vi.mocked(useFeatureFlag);

const ticketsAnalyticsLink = () =>
  screen.queryByRole('link', { name: 'Tickets Analytics' });

// The Tickets Analytics entry point belongs to analytics viewers with the
// buy-ticket flag on, immediately after the existing Analytics link.
describe('AccountBar Tickets Analytics link visibility', () => {
  beforeEach(() => {
    canBuyTicket.mockReturnValue(true);
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('hides the link from guests', () => {
    renderBar();

    expect(ticketsAnalyticsLink()).not.toBeInTheDocument();
  });

  it('hides the link from signed-in non-viewers', () => {
    store.dispatch(setSession({ email: 'user@test.dev' }));
    renderBar();

    expect(ticketsAnalyticsLink()).not.toBeInTheDocument();
  });

  it('hides the link from a viewer while the flag is off', () => {
    canBuyTicket.mockReturnValue(false);
    store.dispatch(setSession({ email: 'admin@test.dev' }));
    renderBar();

    expect(ticketsAnalyticsLink()).not.toBeInTheDocument();
  });

  it('shows the link after Analytics and opens /analytics/tickets', () => {
    store.dispatch(setSession({ email: 'admin@test.dev' }));
    renderBar();

    const analyticsLink = screen.getByRole('link', { name: 'Analytics' });
    const link = ticketsAnalyticsLink();

    expect(link).toBeVisible();
    expect(link).toHaveAttribute('href', '/analytics/tickets');
    expect(analyticsLink.nextElementSibling).toBe(link);

    fireEvent.click(link as HTMLElement);
    expect(location()).toBe('/analytics/tickets');
  });
});
