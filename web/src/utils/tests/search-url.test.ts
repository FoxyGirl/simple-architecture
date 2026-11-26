import { describe, expect, it } from 'vitest';

import {
  hasSearchParams,
  isSameRequest,
  parseSearchState,
  serializeSearchState,
  toRequest,
} from '../search-url';

describe('parseSearchState', () => {
  it('reads the applied search, genre and page', () => {
    expect(parseSearchState('?search=world&genre=Drama&page=2')).toEqual({
      search: 'world',
      genre: 'Drama',
      page: 2,
    });
  });

  it('accepts a query string without the leading question mark', () => {
    expect(parseSearchState('search=world')).toEqual({
      search: 'world',
      genre: 'All genres',
      page: 1,
    });
  });

  it('falls back to the defaults for a bare URL', () => {
    expect(parseSearchState('')).toEqual({
      search: '',
      genre: 'All genres',
      page: 1,
    });
  });

  it('trims the search and defaults invalid values', () => {
    expect(parseSearchState('?search=+office+&page=abc')).toEqual({
      search: 'office',
      genre: 'All genres',
      page: 1,
    });
  });
});

describe('serializeSearchState', () => {
  it('omits parameters equal to their defaults', () => {
    expect(
      serializeSearchState({
        search: '',
        genre: 'All genres',
        page: 1,
      }).toString(),
    ).toBe('');
  });

  it('writes non-default values in a stable order', () => {
    expect(
      serializeSearchState({
        search: 'world',
        genre: 'Drama',
        page: 2,
      }).toString(),
    ).toBe('search=world&genre=Drama&page=2');
  });

  it('round-trips a state through parse and serialize', () => {
    const state = { search: 'world', genre: 'Comedy', page: 3 };
    expect(parseSearchState(serializeSearchState(state).toString())).toEqual(
      state,
    );
  });
});

describe('toRequest', () => {
  it('maps the default genre onto an undefined request filter', () => {
    expect(toRequest('world', { genre: 'All genres', page: 2 })).toEqual({
      query: 'world',
      genre: undefined,
      page: 2,
    });
  });

  it('carries a concrete genre as the request filter', () => {
    expect(toRequest('world', { genre: 'Drama', page: 1 })).toEqual({
      query: 'world',
      genre: 'Drama',
      page: 1,
    });
  });
});

describe('url state helpers', () => {
  it('detects whether any synchronized parameter is present', () => {
    expect(hasSearchParams('')).toBe(false);
    expect(hasSearchParams('?search=')).toBe(true);
    expect(hasSearchParams('?page=2')).toBe(true);
  });

  it('compares requests field by field', () => {
    const request = { query: 'a', genre: 'Drama', page: 2 };
    expect(isSameRequest(request, { ...request })).toBe(true);
    expect(isSameRequest(request, { ...request, page: 3 })).toBe(false);
    expect(isSameRequest(null, request)).toBe(false);
  });
});
