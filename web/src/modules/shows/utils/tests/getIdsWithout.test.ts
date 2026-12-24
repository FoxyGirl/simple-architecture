import { describe, expect, it } from 'vitest';

import { getIdsWithout } from '../getIdsWithout';

describe('getIdsWithout', () => {
  it('removes the id from the list', () => {
    expect(getIdsWithout({ ids: [1, 2, 3], id: 2 })).toEqual([1, 3]);
  });

  it('passes a list without the id through as a copy', () => {
    expect(getIdsWithout({ ids: [1, 3], id: 2 })).toEqual([1, 3]);
  });

  it('empties a single-id list', () => {
    expect(getIdsWithout({ ids: [2], id: 2 })).toEqual([]);
  });
});
