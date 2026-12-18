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

const ticketsLink = () => screen.queryByRole('link', { name: 'My Tickets' });

// The My Tickets entry point belongs to the signed-in account area: a guest
// never sees it, because the route itself is guarded as well.
describe('AccountBar My Tickets link visibility', () => {
  beforeEach(() => {
    canBuyTicket.mockReturnValue(true);
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('hides the link from guests', () => {
    renderBar();

    expect(ticketsLink()).not.toBeInTheDocument();
  });

  it('shows the link to a signed-in account and opens /tickets', () => {
    store.dispatch(setSession({ email: 'ada@test.dev' }));
    renderBar();

    const link = ticketsLink();

    expect(link).toBeVisible();
    expect(link).toHaveAttribute('href', '/tickets');

    fireEvent.click(link as HTMLElement);
    expect(location()).toBe('/tickets');
  });

  it('hides the link from a signed-in account while the flag is off', () => {
    canBuyTicket.mockReturnValue(false);
    store.dispatch(setSession({ email: 'ada@test.dev' }));
    renderBar();

    expect(ticketsLink()).not.toBeInTheDocument();
  });
});
