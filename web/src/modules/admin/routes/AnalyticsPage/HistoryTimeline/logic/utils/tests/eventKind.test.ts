import { describe, expect, it } from 'vitest';

import { ANALYTICS_EVENT } from '~/libs/analytics';

import { EVENT_KIND } from '../../../constants';

import { eventKind } from '../eventKind';

describe('eventKind', () => {
  it('maps catalog names onto the timeline accent kinds', () => {
    expect(eventKind(ANALYTICS_EVENT.PAGE_VIEW)).toBe(EVENT_KIND.BROWSING);
    expect(eventKind(ANALYTICS_EVENT.ANALYTICS_USER_SELECT)).toBe(
      EVENT_KIND.BROWSING,
    );
    expect(eventKind(ANALYTICS_EVENT.SEARCH_SUBMIT)).toBe(EVENT_KIND.SEARCH);
    expect(eventKind(ANALYTICS_EVENT.FAVORITE_ADD)).toBe(EVENT_KIND.FAVORITES);
    expect(eventKind(ANALYTICS_EVENT.SIGN_OUT)).toBe(EVENT_KIND.ACCOUNT);
    expect(eventKind(ANALYTICS_EVENT.FLAG_CREATE)).toBe(EVENT_KIND.FLAGS);
  });

  it('maps every ticket event onto the tickets kind', () => {
    expect(eventKind(ANALYTICS_EVENT.TICKET_FLOW_START)).toBe(
      EVENT_KIND.TICKETS,
    );
    expect(eventKind(ANALYTICS_EVENT.TICKET_HALL_SELECT)).toBe(
      EVENT_KIND.TICKETS,
    );
    expect(eventKind(ANALYTICS_EVENT.TICKET_SHOWTIME_SELECT)).toBe(
      EVENT_KIND.TICKETS,
    );
    expect(eventKind(ANALYTICS_EVENT.TICKET_SEAT_SELECT)).toBe(
      EVENT_KIND.TICKETS,
    );
    expect(eventKind(ANALYTICS_EVENT.TICKET_PURCHASE_ERROR)).toBe(
      EVENT_KIND.TICKETS,
    );
    expect(eventKind(ANALYTICS_EVENT.TICKET_SUMMARY_OPEN)).toBe(
      EVENT_KIND.TICKETS,
    );
    expect(eventKind(ANALYTICS_EVENT.TICKET_PURCHASED)).toBe(
      EVENT_KIND.TICKETS,
    );
  });

  it('falls back to the unknown kind for foreign names', () => {
    expect(eventKind('legacy_ping')).toBe(EVENT_KIND.UNKNOWN);
  });
});
