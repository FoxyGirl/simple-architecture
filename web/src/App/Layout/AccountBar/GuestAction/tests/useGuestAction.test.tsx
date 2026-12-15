import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LOGIN_PATH } from '~/constants';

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

describe('useGuestAction', () => {
  beforeEach(() => {
    route.pathname = '/';
  });

  afterEach(cleanup);

  it('leaves the sign-in page flag off on another route', () => {
    const { result } = renderHook(() => useGuestAction());

    expect(result.current.isSignInPage).toBe(false);
  });

  it('flags the sign-in page on the login route', () => {
    route.pathname = LOGIN_PATH;
    const { result } = renderHook(() => useGuestAction());

    expect(result.current.isSignInPage).toBe(true);
  });
});
