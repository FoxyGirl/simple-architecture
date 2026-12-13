import { describe, expect, it } from 'vitest';

import { fromFavoritesParams } from '../fromFavoritesParams';
import { toFavoritesParams } from '../toFavoritesParams';

describe('favorites URL mirror codec', () => {
  it('serializes a page beyond the first into the query string', () => {
    expect(toFavoritesParams({ page: 3 })).toBe('?page=3');
  });

  it('serializes the first page as an empty query string', () => {
    expect(toFavoritesParams({ page: 1 })).toBe('');
  });

  it('parses the mirrored page', () => {
    expect(fromFavoritesParams('?page=2')).toEqual({ page: 2 });
  });

  it('round-trips a mirrored selection', () => {
    const selection = { page: 4 };

    expect(fromFavoritesParams(toFavoritesParams(selection))).toEqual(
      selection,
    );
  });

  it('parses an empty or missing query string as the first page', () => {
    expect(fromFavoritesParams('')).toEqual({ page: 1 });
    expect(fromFavoritesParams('?genre=Drama')).toEqual({ page: 1 });
  });

  it('replaces an invalid page with 1', () => {
    const pageOf = (search: string) => fromFavoritesParams(search).page;

    expect(pageOf('?page=abc')).toBe(1);
    expect(pageOf('?page=0')).toBe(1);
    expect(pageOf('?page=-2')).toBe(1);
    expect(pageOf('?page=2.5')).toBe(1);
    expect(pageOf('?page=2')).toBe(2);
  });
});
