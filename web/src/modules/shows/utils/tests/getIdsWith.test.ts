import { describe, expect, it } from 'vitest';

import { getIdsWith } from '../getIdsWith';

describe('getIdsWith', () => {
  it('appends the id to a non-empty list', () => {
    expect(getIdsWith({ ids: [1, 2], id: 3 })).toEqual([1, 2, 3]);
  });

  it('starts a list from an empty one', () => {
    expect(getIdsWith({ ids: [], id: 7 })).toEqual([7]);
  });

  it('leaves the source list untouched', () => {
    const ids = [1, 2];

    getIdsWith({ ids, id: 3 });

    expect(ids).toEqual([1, 2]);
  });
});
