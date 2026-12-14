import { describe, expect, it } from 'vitest';

import { ANALYTICS_USER_KIND } from '~/constants';

import { getHeadingMeta } from '../getHeadingMeta';

describe('getHeadingMeta', () => {
  it('is null while no identity is selected', () => {
    expect(getHeadingMeta({ kind: null, visibleEventsCount: 0 })).toBeNull();
  });

  it('counts the visible events of a signed-in user', () => {
    expect(
      getHeadingMeta({
        kind: ANALYTICS_USER_KIND.USER,
        visibleEventsCount: 6,
      }),
    ).toBe('6 events · signed-in user');
  });

  it('names an anonymous visitor and pluralizes a single event', () => {
    expect(
      getHeadingMeta({
        kind: ANALYTICS_USER_KIND.ANONYMOUS,
        visibleEventsCount: 1,
      }),
    ).toBe('1 event · anonymous visitor');
  });
});
