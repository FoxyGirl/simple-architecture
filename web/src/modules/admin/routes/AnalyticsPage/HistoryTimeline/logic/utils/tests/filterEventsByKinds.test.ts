import { describe, expect, it } from 'vitest';

import { ANALYTICS_EVENT } from '~/libs/analytics';

import type { AnalyticsEvent } from '~/types/analytics';

import { ANALYTICS_USER_KIND } from '~/constants';
import { EVENT_KIND } from '../../../constants';

import { filterEventsByKinds } from '../filterEventsByKinds';

const event = (id: string, name: string): AnalyticsEvent => ({
  id,
  userId: 'admin@test.dev',
  userKind: ANALYTICS_USER_KIND.USER,
  name,
  payload: {},
  timestamp: 0,
});

// One event of every kind plus a foreign name the chips cannot reach.
const EVENTS: AnalyticsEvent[] = [
  event('e1', ANALYTICS_EVENT.PAGE_VIEW),
  event('e2', ANALYTICS_EVENT.SEARCH_SUBMIT),
  event('e3', ANALYTICS_EVENT.FAVORITE_ADD),
  event('e4', ANALYTICS_EVENT.SIGN_OUT),
  event('e5', ANALYTICS_EVENT.FLAG_CREATE),
  event('e6', ANALYTICS_EVENT.TICKET_PURCHASED),
  event('e7', 'legacy_ping'),
];

const ids = (events: AnalyticsEvent[]) => events.map(({ id }) => id);

describe('filterEventsByKinds', () => {
  it('returns every event, including unknown kinds, when no kind is selected', () => {
    expect(filterEventsByKinds(EVENTS, [])).toEqual(EVENTS);
  });

  it('keeps only the events of the selected kind', () => {
    expect(ids(filterEventsByKinds(EVENTS, [EVENT_KIND.SEARCH]))).toEqual([
      'e2',
    ]);
    expect(ids(filterEventsByKinds(EVENTS, [EVENT_KIND.FLAGS]))).toEqual([
      'e5',
    ]);
    expect(ids(filterEventsByKinds(EVENTS, [EVENT_KIND.TICKETS]))).toEqual([
      'e6',
    ]);
  });

  it('unions multiple selected kinds', () => {
    expect(
      ids(filterEventsByKinds(EVENTS, [EVENT_KIND.SEARCH, EVENT_KIND.ACCOUNT])),
    ).toEqual(['e2', 'e4']);
  });

  it('preserves the input order regardless of the selection order', () => {
    expect(
      ids(filterEventsByKinds(EVENTS, [EVENT_KIND.FLAGS, EVENT_KIND.BROWSING])),
    ).toEqual(['e1', 'e5']);
  });
});
