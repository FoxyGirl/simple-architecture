import { beforeEach, describe, expect, it } from 'vitest';

import {
  legacySeatBody,
  login,
  postTicket,
  resetStores,
  ticketBody,
} from './tickets-probe';

const ADA = 'ada@example.com';

describe('tickets API validation', () => {
  beforeEach(resetStores);

  it('POST /api/tickets answers 400 { error } for invalid bodies', async () => {
    const cookie = await login(ADA);

    const cases: object[] = [
      {},
      { ...ticketBody(11), show: { id: 'x', name: '' } },
      { ...ticketBody(11), hallId: 'hall-9' },
      // A showtime of another hall never validates for hall-1.
      { ...ticketBody(11), showtimeId: 'hall-2-st-1' },
      { ...ticketBody(11), seats: [] },
      {
        ...ticketBody(11),
        seats: [
          { row: 'C', number: 7 },
          { row: 'C', number: 7 },
        ],
      },
      { ...ticketBody(11), seats: { row: 'C', number: 7 } },
      { ...ticketBody(11), seats: [{ row: 'Z', number: 7 }] },
      { ...ticketBody(11), seats: [{ row: 'C', number: 99 }] },
      { ...ticketBody(11), seats: [{ row: 'C' }] },
      legacySeatBody(11),
    ];

    for (const body of cases) {
      const response = await postTicket(cookie, body);

      expect(response.status).toBe(400);
      expect(typeof response.body.error).toBe('string');
    }
  });
});
