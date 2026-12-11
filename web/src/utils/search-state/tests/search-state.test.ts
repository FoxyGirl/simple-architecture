import { describe, expect, it } from 'vitest';

import { ALL_GENRES } from '~/constants';

import { fromSearchParams } from '../fromSearchParams';
import { toSearchParams } from '../toSearchParams';
import { withSearch } from '../withSearch';

describe('selection transitions', () => {
  it('withSearch applies the trimmed query and resets genre and page', () => {
    expect(withSearch('  office  ')).toEqual({
      search: 'office',
      genre: 'All genres',
      page: 1,
    });
  });
});

describe('URL mirror codec', () => {
  it('serializes the full selection into the query string', () => {
    expect(toSearchParams({ search: 'office', genre: 'Comedy', page: 2 })).toBe(
      '?q=office&genre=Comedy&page=2',
    );
  });

  it('omits the default genre and page', () => {
    expect(
      toSearchParams({ search: 'office', genre: ALL_GENRES, page: 1 }),
    ).toBe('?q=office');
  });

  it('serializes the idle selection as an empty query string', () => {
    expect(toSearchParams({ search: '', genre: ALL_GENRES, page: 1 })).toBe('');
  });

  it('escapes values that need URL encoding', () => {
    expect(
      toSearchParams({ search: 'the office', genre: ALL_GENRES, page: 1 }),
    ).toBe('?q=the+office');
  });

  it('parses the full mirrored query string', () => {
    expect(fromSearchParams('?q=office&genre=Comedy&page=2')).toEqual({
      search: 'office',
      genre: 'Comedy',
      page: 2,
    });
  });

  it('round-trips an applied selection', () => {
    const selection = { search: 'the office', genre: 'Sci-Fi', page: 3 };

    expect(fromSearchParams(toSearchParams(selection))).toEqual(selection);
  });

  it('parses an empty query string as the idle selection', () => {
    expect(fromSearchParams('')).toEqual({
      search: '',
      genre: ALL_GENRES,
      page: 1,
    });
  });

  it('falls back to the idle selection without a query', () => {
    expect(fromSearchParams('?genre=Comedy&page=2')).toEqual({
      search: '',
      genre: ALL_GENRES,
      page: 1,
    });
  });

  it('trims the parsed query', () => {
    expect(fromSearchParams('?q=%20%20office%20')).toEqual({
      search: 'office',
      genre: ALL_GENRES,
      page: 1,
    });
  });

  it('replaces a missing or invalid page with 1', () => {
    const pageOf = (search: string) => fromSearchParams(search).page;

    expect(pageOf('?q=office')).toBe(1);
    expect(pageOf('?q=office&page=abc')).toBe(1);
    expect(pageOf('?q=office&page=0')).toBe(1);
    expect(pageOf('?q=office&page=-2')).toBe(1);
    expect(pageOf('?q=office&page=2.5')).toBe(1);
    expect(pageOf('?q=office&page=2')).toBe(2);
  });

  it('replaces an empty genre parameter with the default', () => {
    expect(fromSearchParams('?q=office&genre=')).toEqual({
      search: 'office',
      genre: ALL_GENRES,
      page: 1,
    });
  });
});
