import { describe, expect, it } from 'vitest';

import { withGenre, withPage, withSearch } from '../search-state';

describe('selection transitions', () => {
  const state = { search: 'world', genre: 'Drama', page: 3 };

  it('withSearch applies the trimmed query and resets genre and page', () => {
    expect(withSearch(state, '  office  ')).toEqual({
      search: 'office',
      genre: 'All genres',
      page: 1,
    });
  });

  it('withGenre selects the genre and resets the page', () => {
    expect(withGenre(state, 'Comedy')).toEqual({
      search: 'world',
      genre: 'Comedy',
      page: 1,
    });
  });

  it('withPage keeps the search and genre', () => {
    expect(withPage(state, 2)).toEqual({
      search: 'world',
      genre: 'Drama',
      page: 2,
    });
  });
});
