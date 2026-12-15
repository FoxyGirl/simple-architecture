import { describe, expect, it } from 'vitest';

import { getIsFavoritesVisible } from '../getIsFavoritesVisible';

describe('getIsFavoritesVisible', () => {
  it('shows a loaded list once the load is over', () => {
    expect(getIsFavoritesVisible({ isLoading: false, showsCount: 3 })).toBe(
      true,
    );
  });

  it('hides the list while a page switch reloads', () => {
    expect(getIsFavoritesVisible({ isLoading: true, showsCount: 3 })).toBe(
      false,
    );
  });

  it('hides the list before any page has loaded', () => {
    expect(getIsFavoritesVisible({ isLoading: false, showsCount: null })).toBe(
      false,
    );
  });
});
