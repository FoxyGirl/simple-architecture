import { describe, expect, it } from 'vitest';

import { getIsEmptyUserList } from '../getIsEmptyUserList';

describe('getIsEmptyUserList', () => {
  it('reports an empty list only for a finished request without users', () => {
    expect(
      getIsEmptyUserList({ isLoading: false, isError: false, usersCount: 0 }),
    ).toBe(true);
  });

  it('is not empty while users are listed', () => {
    expect(
      getIsEmptyUserList({ isLoading: false, isError: false, usersCount: 2 }),
    ).toBe(false);
  });

  it('is not empty while the request is loading or failed', () => {
    expect(
      getIsEmptyUserList({ isLoading: true, isError: false, usersCount: 0 }),
    ).toBe(false);
    expect(
      getIsEmptyUserList({ isLoading: false, isError: true, usersCount: 0 }),
    ).toBe(false);
  });
});
