import { beforeEach, describe, expect, it } from 'vitest';

import {
  addTicket,
  getTickets,
  resetTickets,
  ticketsByEmail,
} from '../storage';

import { ADA, clearAll, GRACE, ticket } from './fixtures';

describe('tickets storage', () => {
  beforeEach(clearAll);

  it("appends a ticket to that email's list only", () => {
    addTicket(ADA, ticket('t-1', '2026-12-20T18:30:00.000Z'));

    expect(ticketsByEmail[ADA]).toHaveLength(1);
    expect(ticketsByEmail[GRACE]).toBeUndefined();
  });

  it('reads an unknown email back as an empty list', () => {
    expect(getTickets(GRACE)).toEqual([]);
  });

  it("reads one email's tickets ordered by showtime, not insertion", () => {
    addTicket(ADA, ticket('late', '2026-12-23T19:45:00.000Z'));
    addTicket(ADA, ticket('early', '2026-12-20T18:30:00.000Z'));
    addTicket(ADA, ticket('mid', '2026-12-21T12:30:00.000Z'));

    expect(getTickets(ADA).map((stored) => stored.id)).toEqual([
      'early',
      'mid',
      'late',
    ]);
  });

  it('resetTickets empties every email — the restart stand-in', () => {
    addTicket(ADA, ticket('t-1', '2026-12-20T18:30:00.000Z'));
    addTicket(GRACE, ticket('t-2', '2026-12-21T12:30:00.000Z'));

    resetTickets();

    expect(ticketsByEmail).toEqual({});
  });
});
