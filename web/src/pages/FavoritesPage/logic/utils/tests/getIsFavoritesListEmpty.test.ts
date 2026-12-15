import { describe, expect, it } from 'vitest';

import { getIsFavoritesListEmpty } from '../getIsFavoritesListEmpty';

describe('getIsFavoritesListEmpty', () => {
  it('reports an empty list for a loaded page without shows', () => {
    expect(getIsFavoritesListEmpty({ isLoading: false, showsCount: 0 })).toBe(
      true,
    );
  });

  it('is not empty while the page still loads or has shows', () => {
    expect(getIsFavoritesListEmpty({ isLoading: true, showsCount: 0 })).toBe(
      false,
    );
    expect(getIsFavoritesListEmpty({ isLoading: false, showsCount: 3 })).toBe(
      false,
    );
  });

  it('is not empty before any page has loaded', () => {
    expect(
      getIsFavoritesListEmpty({ isLoading: false, showsCount: null }),
    ).toBe(false);
  });
});
