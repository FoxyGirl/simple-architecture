import { describe, expect, it } from 'vitest';

import { ANALYTICS_EVENT } from '~/libs/analytics';

import { describeEvent } from '../describeEvent';

// The purchase funnel reads as one story in the Timeline: the flow start,
// the screening selections, the seat toggles and the confirmed ticket.
describe('describeEvent ticket events', () => {
  it('describes the flow start and the screening selections', () => {
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_FLOW_START, {
        showName: 'Space Tour',
      }),
    ).toBe('Started buying a ticket for Space Tour');
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_HALL_SELECT, {
        hallName: 'Hall 2 · Orion',
      }),
    ).toBe('Chose the hall Hall 2 · Orion');
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_SHOWTIME_SELECT, {
        showtimeLabel: 'Sun, Dec 20 · 12:30',
      }),
    ).toBe('Chose the showtime Sun, Dec 20 · 12:30');
  });

  it('describes a seat toggle and a failed attempt', () => {
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_SEAT_SELECT, {
        seat: 'C5',
        selected: true,
        seatCount: 2,
      }),
    ).toBe('Selected seat C5 (2 selected)');
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_SEAT_SELECT, {
        seat: 'C5',
        selected: false,
        seatCount: 1,
      }),
    ).toBe('Deselected seat C5 (1 selected)');
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_PURCHASE_ERROR, {
        message: 'Seats are gone',
      }),
    ).toBe('Ticket purchase failed: Seats are gone');
  });

  it('describes the summary arrival before the outcome', () => {
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_SUMMARY_OPEN, {
        showName: 'Space Tour',
        hallName: 'Hall 2 · Orion',
        showtimeLabel: 'Sun, Dec 20 · 12:30',
        seatCount: 2,
      }),
    ).toBe(
      'Opened the purchase summary for Space Tour — Hall 2 · Orion, Sun, Dec 20 · 12:30, 2 seats',
    );
  });

  it('describes a confirmed single- and multi-seat purchase', () => {
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_PURCHASED, {
        showName: 'Space Tour',
        hallName: 'Hall 2 · Orion',
        showtimeLabel: 'Sun, Dec 20 · 12:30',
        seat: 'C5',
      }),
    ).toBe(
      'Bought a ticket for Space Tour — Hall 2 · Orion, Sun, Dec 20 · 12:30, seat C5',
    );
    expect(
      describeEvent(ANALYTICS_EVENT.TICKET_PURCHASED, {
        showName: 'Space Tour',
        hallName: 'Hall 2 · Orion',
        showtimeLabel: 'Sun, Dec 20 · 12:30',
        seats: 'C5, C6',
        ticketCount: 2,
      }),
    ).toBe(
      'Bought a ticket for Space Tour — Hall 2 · Orion, Sun, Dec 20 · 12:30, seats C5, C6 (2 tickets)',
    );
  });
});
