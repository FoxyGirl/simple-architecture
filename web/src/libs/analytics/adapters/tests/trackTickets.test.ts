import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { flushAnalytics } from '../../core/flush';
import { ANALYTICS_EVENT } from '../events';
import {
  trackTicketFlowStart,
  trackTicketHallSelect,
  trackTicketPurchaseError,
  trackTicketPurchased,
  trackTicketSeatSelect,
  trackTicketShowtimeSelect,
} from '../trackTickets';
import { SHOW, TICKET } from './fixtures';
import { createHelpersHarness } from './helpersHarness';

const TICKET_EVENTS = Object.values(ANALYTICS_EVENT).filter((name) =>
  name.startsWith('ticket_'),
);

// The ticket helpers decompose the purchase funnel into one event per
// action; the batch travels through the same recording transport as the
// rest of the catalog helpers.
describe('analytics ticket helpers', () => {
  const harness = createHelpersHarness();

  beforeEach(harness.setup);
  afterEach(harness.teardown);

  it('emits one ticket event per helper, in catalog order', () => {
    trackTicketFlowStart(SHOW, false);
    trackTicketHallSelect('hall-1', 'Hall 1 · Nova');
    trackTicketShowtimeSelect(
      'Hall 1 · Nova',
      'hall-1-st-2',
      'Sat, Dec 19 · 18:30',
    );
    trackTicketSeatSelect({ row: 'C', number: 7 }, true, 1);
    trackTicketPurchaseError('Seats are gone', SHOW, 2);
    trackTicketPurchased(TICKET);

    flushAnalytics();

    const batch = harness.batches[0] ?? [];

    expect(batch.map((event) => event.name)).toEqual(TICKET_EVENTS);
    expect(batch.map((event) => event.payload)).toEqual([
      { showId: 1, showName: 'Show One', requiresSignIn: false },
      { hallId: 'hall-1', hallName: 'Hall 1 · Nova' },
      {
        hallName: 'Hall 1 · Nova',
        showtimeId: 'hall-1-st-2',
        showtimeLabel: 'Sat, Dec 19 · 18:30',
      },
      { seat: 'C7', selected: true, seatCount: 1 },
      {
        message: 'Seats are gone',
        showId: 1,
        showName: 'Show One',
        ticketCount: 2,
      },
      {
        showId: 1,
        showName: 'Show One',
        hallName: 'Hall 1 · Nova',
        showtimeLabel: 'Sat, Dec 19 · 18:30',
        seats: 'C7, C8',
        ticketCount: 2,
      },
    ]);
  });
});
