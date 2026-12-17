import type { Ticket } from '~/types/tickets';

export const ticket = (
  id = '8f3a2c1b-0000-4000-8000-000000000000',
): Ticket => ({
  id,
  show: { id: 11, name: 'Show 11', genres: ['Drama'] } as Ticket['show'],
  hallId: 'hall-1',
  hallName: 'Hall 1 · Nova',
  showtimeId: 'hall-1-st-2',
  startsAt: '2026-12-19T18:30:00.000Z',
  showtimeLabel: 'Sat, Dec 19 · 18:30',
  seat: { row: 'C', number: 7 },
  purchasedAt: '2026-12-17T10:00:00.000Z',
});
