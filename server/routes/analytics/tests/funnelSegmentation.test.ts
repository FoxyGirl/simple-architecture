import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildTicketFunnel } from '../funnel';
import { ADA, T0 } from './fixtures';
import {
  fullPass,
  legacyStep,
  OTHER_SHOW,
  resetFunnelSequence,
  start,
  step,
} from './funnelFixtures';

describe('buildTicketFunnel attempt segmentation', () => {
  beforeEach(() => {
    resetFunnelSequence();
    vi.useFakeTimers();
    vi.setSystemTime(T0);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('segments attempts and ignores events of another show', () => {
    const events = [
      ...fullPass(),
      start(),
      step('ticket_hall_select', { hallId: 'h2', hallName: 'Hall B' }),
      step('ticket_showtime_select', { showtimeLabel: '21:00' }, OTHER_SHOW),
    ];

    const funnel = buildTicketFunnel({ [ADA]: events });

    expect(funnel.stages[0]).toEqual({
      stage: 'flow_start',
      attempts: 2,
      identities: 1,
    });
    expect(funnel.stages[2]).toEqual({
      stage: 'showtime_select',
      attempts: 1,
      identities: 1,
    });
    expect(funnel.outcomes).toEqual({
      purchased: 1,
      error: 0,
      abandoned: 1,
    });
    expect(funnel.stoppedAt).toEqual([{ stage: 'hall_select', attempts: 1 }]);
  });

  it('advances the open attempt with legacy events and drops orphans', () => {
    const events = [
      legacyStep('ticket_hall_select', { hallId: 'h0', hallName: 'Hall 0' }),
      start(),
      legacyStep('ticket_hall_select', { hallId: 'h1', hallName: 'Hall A' }),
      legacyStep('ticket_showtime_select', { showtimeLabel: '18:00' }),
      legacyStep('ticket_seat_select', { selected: true, seatCount: 1 }),
    ];

    const funnel = buildTicketFunnel({ [ADA]: events });

    expect(funnel.stages.map((row) => row.attempts)).toEqual([
      1, 1, 1, 1, 0, 0,
    ]);
    expect(funnel.stoppedAt).toEqual([{ stage: 'seat_select', attempts: 1 }]);
  });

  it('keeps seat_select after a deselection and groups error reasons', () => {
    const events = [
      start(),
      step('ticket_seat_select', { selected: false, seatCount: 0 }),
      ...fullPass().slice(0, 3),
      step('ticket_seat_select', { selected: false, seatCount: 0 }),
      step('ticket_seat_select', { selected: true, seatCount: 1 }),
      step('ticket_seat_select', { selected: false, seatCount: 0 }),
      step('ticket_summary_open', { showtimeLabel: '18:00', seatCount: 0 }),
      step('ticket_purchase_error', { message: 'Payment declined' }),
      start(),
      step('ticket_purchase_error', { message: 'Payment declined' }),
      start(),
      step('ticket_purchase_error', { message: 'Seats taken' }),
    ];

    const funnel = buildTicketFunnel({ [ADA]: events });

    expect(funnel.stages[3]).toEqual({
      stage: 'seat_select',
      attempts: 1,
      identities: 1,
    });
    expect(funnel.outcomes).toEqual({
      purchased: 0,
      error: 3,
      abandoned: 1,
    });
    expect(funnel.errorReasons).toEqual([
      { message: 'Payment declined', count: 2 },
      { message: 'Seats taken', count: 1 },
    ]);
    expect(funnel.stoppedAt).toEqual([
      { stage: 'flow_start', attempts: 3 },
      { stage: 'summary_open', attempts: 1 },
    ]);
  });
});
