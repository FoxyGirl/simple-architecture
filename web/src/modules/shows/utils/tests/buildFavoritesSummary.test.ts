import { describe, expect, it } from 'vitest';

import { buildFavoritesSummary } from '../buildFavoritesSummary';

describe('buildFavoritesSummary', () => {
  it('counts the ids it carries', () => {
    expect(buildFavoritesSummary([4, 8])).toEqual({ count: 2, ids: [4, 8] });
  });

  it('builds an empty summary', () => {
    expect(buildFavoritesSummary([])).toEqual({ count: 0, ids: [] });
  });
});
