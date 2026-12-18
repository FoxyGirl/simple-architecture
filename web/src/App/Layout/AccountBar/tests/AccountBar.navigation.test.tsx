import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import { clearSession } from '~/store/session';

import { location, renderBar } from './accountBarHarness';

describe('AccountBar navigation', () => {
  beforeEach(() => {
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('opens the sign-in page from Home', () => {
    renderBar('/');

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(location()).toBe('/login');
  });

  it('returns to the bare Home from the sign-in page', () => {
    renderBar('/login');

    fireEvent.click(screen.getByRole('button', { name: 'Back to Home' }));

    expect(location()).toBe('/');
  });
});
