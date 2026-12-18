import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';

import { useFlagListPanel } from '../logic/useFlagListPanel';

// The presenter derives isAdmin from VITE_ADMIN_EMAIL, so the suite stubs the
// variable with its own test address instead of depending on web/.env.
const ADMIN_EMAIL = 'admin@example.test';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderPanel = () => renderHook(() => useFlagListPanel(), { wrapper });

describe('useFlagListPanel', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    store.dispatch(clearSession());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it('opens the confirmation for the requested flag and closes it on cancel', () => {
    store.dispatch(setSession({ email: ADMIN_EMAIL }));

    const { result } = renderPanel();

    expect(result.current.isAdmin).toBe(true);
    expect(result.current.flagToDelete).toBeNull();

    act(() => {
      result.current.onRequestDelete('isNeonCardsEnabled');
    });
    expect(result.current.flagToDelete).toBe('isNeonCardsEnabled');

    act(() => {
      result.current.onCancelDelete();
    });
    expect(result.current.flagToDelete).toBeNull();
  });

  it('ignores a delete request from a non-admin', () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));

    const { result } = renderPanel();

    expect(result.current.isAdmin).toBe(false);

    act(() => {
      result.current.onRequestDelete('isNeonCardsEnabled');
    });

    expect(result.current.flagToDelete).toBeNull();
  });
});
