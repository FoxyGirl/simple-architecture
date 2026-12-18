import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';

import { location, renderBar } from './accountBarHarness';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const analyticsLink = () => screen.queryByRole('link', { name: 'Analytics' });

// The Analytics link of the account bar is visible only to signed-in users
// whose email contains `admin` in any case (PRD 015).
describe('AccountBar analytics link visibility', () => {
  beforeEach(() => {
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('hides the link from guests', () => {
    renderBar();

    expect(analyticsLink()).not.toBeInTheDocument();
  });

  it('hides the link from signed-in non-viewers', () => {
    store.dispatch(setSession({ email: 'user@test.dev' }));
    renderBar();

    expect(screen.getByText('user@test.dev')).toBeVisible();
    expect(analyticsLink()).not.toBeInTheDocument();
  });

  it('shows the link to a signed-in viewer and links /analytics', () => {
    store.dispatch(setSession({ email: 'admin@test.dev' }));
    renderBar();

    const link = analyticsLink();

    expect(link).toBeVisible();
    expect(link).toHaveAttribute('href', '/analytics');

    fireEvent.click(link as HTMLElement);
    expect(location()).toBe('/analytics');
  });

  it('shows the link for a mixed-case admin email', () => {
    store.dispatch(setSession({ email: 'TeAm.AdMin@test.dev' }));
    renderBar();

    expect(analyticsLink()).toBeVisible();
  });
});
