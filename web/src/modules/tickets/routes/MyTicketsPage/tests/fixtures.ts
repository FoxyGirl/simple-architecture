import type { SeatRef, Ticket } from '~/types/tickets';

// The default showtime stays ahead of the real clock, so suites asserting an
// upcoming ticket never flip when the hardcoded December 2026 dates pass;
// pass an explicit `startsAt` for a past visit.
const upcomingStartsAt = (): string =>
  new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

export const ticket = (
  id = '8f3a2c1b-0000-4000-8000-000000000000',
  seats: SeatRef[] = [{ row: 'C', number: 7 }],
  startsAt = upcomingStartsAt(),
): Ticket => ({
  id,
  show: { id: 11, name: 'Show 11', genres: ['Drama'] } as Ticket['show'],
  hallId: 'hall-1',
  hallName: 'Hall 1 · Nova',
  showtimeId: 'hall-1-st-2',
  startsAt,
  showtimeLabel: 'Sat, Dec 19 · 18:30',
  seats,
  purchasedAt: '2026-12-17T10:00:00.000Z',
});
