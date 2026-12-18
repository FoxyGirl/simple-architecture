import { describe, expect, it } from 'vitest';

import { getIsPaginationVisible } from '../getIsPaginationVisible';

describe('getIsPaginationVisible', () => {
  it('shows the pagination for a loaded page with favorites', () => {
    expect(getIsPaginationVisible({ isLoading: false, showsCount: 3 })).toBe(
      true,
    );
  });

  it('hides the pagination for an empty page', () => {
    expect(getIsPaginationVisible({ isLoading: false, showsCount: 0 })).toBe(
      false,
    );
  });

  it('hides the pagination before any page has loaded', () => {
    expect(getIsPaginationVisible({ isLoading: false, showsCount: null })).toBe(
      false,
    );
  });
});
