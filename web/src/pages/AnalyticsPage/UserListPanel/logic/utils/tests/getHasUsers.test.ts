import { describe, expect, it } from 'vitest';

import { getHasUsers } from '../getHasUsers';

describe('getHasUsers', () => {
  it('reports rows only for a finished request with users', () => {
    expect(
      getHasUsers({ isLoading: false, isError: false, usersCount: 2 }),
    ).toBe(true);
  });

  it('has no rows while the list is empty', () => {
    expect(
      getHasUsers({ isLoading: false, isError: false, usersCount: 0 }),
    ).toBe(false);
  });

  it('has no rows while the request is loading or failed', () => {
    expect(
      getHasUsers({ isLoading: true, isError: false, usersCount: 2 }),
    ).toBe(false);
    expect(
      getHasUsers({ isLoading: false, isError: true, usersCount: 2 }),
    ).toBe(false);
  });
});
