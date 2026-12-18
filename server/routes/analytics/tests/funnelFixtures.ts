import type { StoredAnalyticsEvent } from '../types';

import { ANALYTICS_USER_KIND } from '../constants';

import { ADA, T0, VISITOR } from './fixtures';

// The event factory of the funnel suite: one event per helper call, with
// strictly increasing timestamps so creation order is history order. The
// payloads mirror what the frontend ticket helpers emit (PRD 020).
export const SHOW = 1;
export const OTHER_SHOW = 2;

let sequence = 0;

export const resetFunnelSequence = (): void => {
  sequence = 0;
};

export const makeEvent = (
  name: string,
  payload: Record<string, unknown> = {},
  userId = ADA,
): StoredAnalyticsEvent => {
  sequence += 1;

  return {
    id: `${userId}-${name}-${sequence}`,
    userId,
    userKind:
      userId === VISITOR
        ? ANALYTICS_USER_KIND.ANONYMOUS
        : ANALYTICS_USER_KIND.USER,
    name,
    payload,
    timestamp: T0 + sequence,
  };
};

const showFields = (showId = SHOW): Record<string, unknown> => ({
  showId,
  showName: `Show ${showId}`,
});

export const start = (
  showId = SHOW,
  requiresSignIn = false,
  userId = ADA,
): StoredAnalyticsEvent =>
  makeEvent(
    'ticket_flow_start',
    { ...showFields(showId), requiresSignIn },
    userId,
  );

export const step = (
  name: string,
  extra: Record<string, unknown> = {},
  showId = SHOW,
  userId = ADA,
): StoredAnalyticsEvent =>
  makeEvent(name, { ...showFields(showId), ...extra }, userId);

/** A legacy selection event: the payload carries no show identity. */
export const legacyStep = (
  name: string,
  extra: Record<string, unknown> = {},
): StoredAnalyticsEvent => makeEvent(name, extra);

/** The complete purchase story: every stage up to `purchased`. */
export const fullPass = (userId = ADA): StoredAnalyticsEvent[] => [
  start(SHOW, false, userId),
  step(
    'ticket_hall_select',
    { hallId: 'h1', hallName: 'Hall A' },
    SHOW,
    userId,
  ),
  step(
    'ticket_showtime_select',
    { hallName: 'Hall A', showtimeId: 's1', showtimeLabel: '18:00' },
    SHOW,
    userId,
  ),
  step(
    'ticket_seat_select',
    { seat: 'A1', selected: true, seatCount: 1 },
    SHOW,
    userId,
  ),
  step(
    'ticket_summary_open',
    { hallName: 'Hall A', showtimeLabel: '18:00', seatCount: 1 },
    SHOW,
    userId,
  ),
  step(
    'ticket_purchased',
    {
      hallName: 'Hall A',
      showtimeLabel: '18:00',
      seats: 'A1',
      ticketCount: 1,
    },
    SHOW,
    userId,
  ),
];
