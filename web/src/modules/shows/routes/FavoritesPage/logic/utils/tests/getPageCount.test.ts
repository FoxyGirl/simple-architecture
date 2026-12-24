import { describe, expect, it } from 'vitest';

import { getPageCount } from '../getPageCount';

describe('getPageCount', () => {
  it('rounds a partial last page up', () => {
    expect(getPageCount({ totalCount: 7, perPage: 3 })).toBe(3);
  });

  it('counts exact divisions without an extra page', () => {
    expect(getPageCount({ totalCount: 6, perPage: 3 })).toBe(2);
  });

  it('clamps an empty list to a single page', () => {
    expect(getPageCount({ totalCount: 0, perPage: 3 })).toBe(1);
  });
});
