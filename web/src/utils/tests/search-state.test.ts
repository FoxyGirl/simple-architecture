import { describe, expect, it } from 'vitest';

import { withSearch } from '../search-state';

describe('selection transitions', () => {
  it('withSearch applies the trimmed query and resets genre and page', () => {
    expect(withSearch('  office  ')).toEqual({
      search: 'office',
      genre: 'All genres',
      page: 1,
    });
  });
});
