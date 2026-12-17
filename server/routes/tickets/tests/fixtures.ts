import type { Show } from '@server/types';

import type { Ticket } from '../types';

import { ticketsByEmail } from '../storage';

export const ADA = 'ada@example.com';
export const GRACE = 'grace@example.com';

export const show = (id: number): Show =>
  ({ id, name: `Show ${id}`, genres: ['Drama'] }) as Show;

/** A stored ticket shape for the storage-level cases. */
export const ticket = (
  id: string,
  startsAt: string,
  purchasedAt = '2026-12-17T10:00:00.000Z',
): Ticket => ({
  id,
  show: show(11),
  hallId: 'hall-1',
  hallName: 'Hall 1 · Nova',
  showtimeId: 'hall-1-st-2',
  startsAt,
  showtimeLabel: 'Sat, Dec 20 · 18:30',
  seats: [{ row: 'C', number: 7 }],
  purchasedAt,
});

/** The exported storage seam: start every case from no lists at all. */
export const clearAll = (): void => {
  for (const email of Object.keys(ticketsByEmail)) {
    delete ticketsByEmail[email];
  }
};
