import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useGuestAction } from '../logic/useGuestAction';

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

const renderAction = () => renderHook(() => useGuestAction());

describe('useGuestAction navigation', () => {
  beforeEach(() => {
    navigate.mockReset();
    route.pathname = '/';
  });

  afterEach(cleanup);

  it('opens the sign-in page', () => {
    const { result } = renderAction();

    result.current.goToSignIn();

    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('opens the sign-in page from another route the same way', () => {
    route.pathname = '/favorites';
    const { result } = renderAction();

    result.current.goToSignIn();

    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('returns to the bare Home', () => {
    route.pathname = '/login';
    const { result } = renderAction();

    result.current.goToHome();

    expect(navigate).toHaveBeenCalledWith('/');
  });
});
