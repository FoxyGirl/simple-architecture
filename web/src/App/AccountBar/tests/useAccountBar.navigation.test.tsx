import { cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';

import { useAccountBar } from '../logic/useAccountBar';

const navigate = vi.fn();
const route = { pathname: '/' };

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useLocation: () => route,
    useNavigate: () => navigate,
  };
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderBar = () => renderHook(() => useAccountBar(), { wrapper });

describe('useAccountBar navigation', () => {
  beforeEach(() => {
    navigate.mockReset();
    route.pathname = '/';
  });

  afterEach(cleanup);

  it('opens the sign-in page', () => {
    const { result } = renderBar();

    result.current.goToSignIn();

    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('opens the sign-in page from another route the same way', () => {
    route.pathname = '/favorites';
    const { result } = renderBar();

    result.current.goToSignIn();

    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('returns to the bare Home', () => {
    route.pathname = '/login';
    const { result } = renderBar();

    result.current.goToHome();

    expect(navigate).toHaveBeenCalledWith('/');
  });
});
