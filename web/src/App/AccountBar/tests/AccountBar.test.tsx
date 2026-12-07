import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import { clearSession, setSession, selectSessionEmail } from '~/store/session';
import { stubApi } from '~/test/api-mock';
import buttonStyles from '~/ui-kit/Button/Button.module.css';

import { decorativeIcon, location, renderBar } from './accountBarHarness';

import styles from '../AccountBar.module.css';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('AccountBar', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('renders the guest Sign in through the ui-kit Button with an icon', () => {
    renderBar();

    const button = screen.getByRole('button', { name: 'Sign in' });

    expect(button).toHaveClass(buttonStyles.button);
    expect(decorativeIcon(button)).not.toBeNull();
  });

  it('navigates to the sign-in page from the guest entry point', () => {
    renderBar();

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(location()).toBe('/login');
  });

  it('links the brand back to Home', () => {
    renderBar('/favorites');

    const brand = screen.getByRole('link', { name: 'ScreenScout' });

    expect(brand).toHaveAttribute('href', '/');
    expect(screen.getByText('ScreenScout')).toHaveClass(styles.brandText);

    fireEvent.click(brand);

    expect(location()).toBe('/');
  });

  it('swaps Sign in for a Back to Home action on the sign-in page', () => {
    renderBar('/login');

    expect(
      screen.queryByRole('button', { name: 'Sign in' }),
    ).not.toBeInTheDocument();

    const button = screen.getByRole('button', { name: 'Back to Home' });

    expect(button).toHaveClass(buttonStyles.button);
    expect(decorativeIcon(button)).not.toBeNull();

    fireEvent.click(button);

    expect(location()).toBe('/');
  });

  it('renders the email and a Logout ui-kit Button with an icon', async () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));
    stubApi(api, { logout: () => ({ email: null }) });
    renderBar();

    expect(screen.getByText('ada@example.com')).toBeVisible();

    const button = screen.getByRole('button', { name: 'Logout' });

    expect(button).toHaveClass(buttonStyles.button);
    expect(decorativeIcon(button)).not.toBeNull();

    fireEvent.click(button);

    await waitFor(() =>
      expect(selectSessionEmail(store.getState())).toBeNull(),
    );
  });
});
