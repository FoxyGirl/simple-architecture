import type { Cinema, SeatCell, Ticket } from '~/types/tickets';
import type { Show } from '~/types/show';

export const show = (id: number): Show =>
  ({ id, name: `Show ${id}`, genres: ['Drama'] }) as Show;

export const cinema = (id = 'hall-1'): Cinema => ({
  id,
  name: 'Hall 1 · Nova',
  rows: 6,
  seatsPerRow: 10,
  features: ['Dolby Atmos'],
  showtimes: [
    {
      id: `${id}-st-1`,
      hallId: id,
      startsAt: '2026-12-19T15:00:00.000Z',
      label: 'Sat, Dec 19 · 15:00',
    },
    {
      id: `${id}-st-2`,
      hallId: id,
      startsAt: '2026-12-19T18:30:00.000Z',
      label: 'Sat, Dec 19 · 18:30',
    },
  ],
});

export const seats = (): SeatCell[] => [
  { row: 'A', number: 1, occupied: false },
  { row: 'A', number: 2, occupied: true },
];

export const ticket = (id = 't-1'): Ticket => ({
  id,
  show: show(11),
  hallId: 'hall-1',
  hallName: 'Hall 1 · Nova',
  showtimeId: 'hall-1-st-2',
  startsAt: '2026-12-19T18:30:00.000Z',
  showtimeLabel: 'Sat, Dec 19 · 18:30',
  seats: [{ row: 'C', number: 7 }],
  purchasedAt: '2026-12-17T10:00:00.000Z',
});
