import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';

import { useFlagListPanel } from '../logic/useFlagListPanel';

// The presenter reads the flags Entity and the session email through
// useSelector and derives isAdmin from VITE_ADMIN_EMAIL — the value comes
// from web/.env, which Vitest loads, so the test signs in with that email
// instead of stubbing the environment.
const adminEmail = import.meta.env.VITE_ADMIN_EMAIL ?? '';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderPanel = () => renderHook(() => useFlagListPanel(), { wrapper });

describe('useFlagListPanel', () => {
  beforeEach(() => {
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('opens the confirmation for the requested flag and closes it on cancel', () => {
    store.dispatch(setSession({ email: adminEmail }));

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
