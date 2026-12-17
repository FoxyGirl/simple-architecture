import { describe, expect, it } from 'vitest';

import { getHallRedirectPath } from '../getHallRedirectPath';

describe('getHallRedirectPath', () => {
  it('asks for a hall when the draft has a show but no hall', () => {
    expect(getHallRedirectPath({ showId: 11, hasHall: false })).toBe(
      '/buy-ticket/11/hall',
    );
  });

  it('stays put once a hall is selected', () => {
    expect(getHallRedirectPath({ showId: 11, hasHall: true })).toBeNull();
  });

  it('does not redirect without a draft show', () => {
    expect(getHallRedirectPath({ showId: null, hasHall: false })).toBeNull();
  });
});
