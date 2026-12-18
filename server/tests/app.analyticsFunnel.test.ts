import { beforeEach, describe, expect, it } from 'vitest';

import { featureFlags, resetFeatureFlags } from '@server/routes/feature-flags';
import {
  getFunnel,
  getFunnelAnonymous,
  login,
  postEvents,
  postEventsAnonymous,
  resetStores,
} from './analytics-probe';

const ADMIN = 'admin@test.dev';
const USER = 'user@test.dev';
const VISITOR = '9b2f7c31-5a4e-4d0b-9c2f-1e8a7b6c5d4e';
const SHOW = { showId: 1, showName: 'Show One' };

const ticket = (name: string, extra: Record<string, unknown>) => ({
  name,
  payload: { ...SHOW, ...extra },
});

const COMPLETE_FLOW = [
  ticket('ticket_flow_start', { requiresSignIn: false }),
  ticket('ticket_hall_select', { hallId: 'h1', hallName: 'Hall A' }),
  ticket('ticket_showtime_select', { showtimeLabel: '18:00' }),
  ticket('ticket_seat_select', { selected: true, seatCount: 1 }),
  ticket('ticket_summary_open', { showtimeLabel: '18:00', seatCount: 1 }),
  ticket('ticket_purchased', { seats: 'A1', ticketCount: 1 }),
];

describe('analytics funnel API', () => {
  let adminCookie: string;
  let userCookie: string;

  beforeEach(async () => {
    resetStores();
    resetFeatureFlags();
    adminCookie = await login(ADMIN);
    userCookie = await login(USER);
  });

  it('is 401 without a session and 403 for a non-viewer email', async () => {
    const anonymous = await getFunnelAnonymous();

    expect(anonymous.status).toBe(401);
    expect(anonymous.body).toEqual({ error: 'Authentication required' });

    const forbidden = await getFunnel(userCookie);

    expect(forbidden.status).toBe(403);
    expect(forbidden.body).toEqual({ error: 'Analytics access required' });
  });

  it('answers the documented aggregate to a viewer', async () => {
    await postEvents(adminCookie, COMPLETE_FLOW);
    await postEventsAnonymous([
      {
        name: 'ticket_flow_start',
        payload: { ...SHOW, requiresSignIn: true },
        anonymousId: VISITOR,
      },
    ]);

    const response = await getFunnel(adminCookie);

    expect(response.status).toBe(200);
    expect(response.body.stages).toEqual([
      { stage: 'flow_start', attempts: 2, identities: 2 },
      { stage: 'hall_select', attempts: 1, identities: 1 },
      { stage: 'showtime_select', attempts: 1, identities: 1 },
      { stage: 'seat_select', attempts: 1, identities: 1 },
      { stage: 'summary_open', attempts: 1, identities: 1 },
      { stage: 'purchased', attempts: 1, identities: 1 },
    ]);
    expect(response.body.outcomes).toEqual({
      purchased: 1,
      error: 0,
      abandoned: 1,
    });
    expect(response.body.stoppedAt).toEqual([
      { stage: 'flow_start', attempts: 1 },
    ]);
    expect(response.body.errorReasons).toEqual([]);
    expect(response.body.signInDetours).toBe(1);
    expect(typeof response.body.generatedAt).toBe('number');
  });

  it('answers zeros for empty storage regardless of the flag', async () => {
    featureFlags.isBuyTicketEnabled = false;

    const empty = await getFunnel(adminCookie);

    expect(empty.status).toBe(200);
    expect(empty.body.stages).toHaveLength(6);
    expect(
      empty.body.stages.every(
        (row: { attempts: number; identities: number }) =>
          row.attempts === 0 && row.identities === 0,
      ),
    ).toBe(true);
    expect(empty.body.outcomes).toEqual({
      purchased: 0,
      error: 0,
      abandoned: 0,
    });
    expect(empty.body.stoppedAt).toEqual([]);
    expect(empty.body.errorReasons).toEqual([]);
    expect(empty.body.signInDetours).toBe(0);

    await postEvents(adminCookie, COMPLETE_FLOW);

    const seeded = await getFunnel(adminCookie);

    expect(seeded.status).toBe(200);
    expect(seeded.body.outcomes.purchased).toBe(1);
  });
});
