import type { Cinema, SeatMap, Showtime } from './types';

// The hardcoded cinema catalog required by the PRD: three halls with their
// future-dated showtimes and a per-hall set of occupied seats. It lives in
// server process memory as a plain constant — there is no availability
// computation and no persistence; two emails may purchase the same seat.
// Row letters run from `A`, seat numbers from 1 to `seatsPerRow`.
const showtime = (
  hallId: string,
  index: number,
  startsAt: string,
  label: string,
): Showtime => ({ id: `${hallId}-st-${index}`, hallId, startsAt, label });

const CINEMAS: Cinema[] = [
  {
    id: 'hall-1',
    name: 'Hall 1 · Nova',
    rows: 6,
    seatsPerRow: 10,
    features: ['Dolby Atmos', 'Recliners'],
    showtimes: [
      showtime('hall-1', 1, '2026-12-19T15:00:00.000Z', 'Sat, Dec 19 · 15:00'),
      showtime('hall-1', 2, '2026-12-19T18:30:00.000Z', 'Sat, Dec 19 · 18:30'),
      showtime('hall-1', 3, '2026-12-20T21:15:00.000Z', 'Sun, Dec 20 · 21:15'),
    ],
  },
  {
    id: 'hall-2',
    name: 'Hall 2 · Orion',
    rows: 5,
    seatsPerRow: 10,
    features: ['4K Laser', 'Stadium seating'],
    showtimes: [
      showtime('hall-2', 1, '2026-12-20T12:30:00.000Z', 'Sun, Dec 20 · 12:30'),
      showtime('hall-2', 2, '2026-12-21T17:00:00.000Z', 'Mon, Dec 21 · 17:00'),
      showtime('hall-2', 3, '2026-12-21T20:00:00.000Z', 'Mon, Dec 21 · 20:00'),
    ],
  },
  {
    id: 'hall-3',
    name: 'Hall 3 · Vega',
    rows: 8,
    seatsPerRow: 12,
    features: ['IMAX', 'Recliners'],
    showtimes: [
      showtime('hall-3', 1, '2026-12-22T19:45:00.000Z', 'Tue, Dec 22 · 19:45'),
      showtime('hall-3', 2, '2026-12-23T20:30:00.000Z', 'Wed, Dec 23 · 20:30'),
    ],
  },
];

// The hardcoded occupied seats per hall: `<row><number>` keys. Everything
// else reads as available — the PRD asks for no real availability tracking.
const OCCUPIED_SEATS: Record<string, string[]> = {
  'hall-1': ['A4', 'A5', 'B8', 'C2', 'D6', 'D7', 'E1', 'E10', 'F3', 'F9'],
  'hall-2': ['A2', 'B5', 'C7', 'D3', 'E9'],
  'hall-3': ['B4', 'B10', 'C6', 'D2', 'D11', 'E5', 'F8', 'G1', 'H12'],
};

/** The full hall list, catalog order. */
export const getCinemas = (): Cinema[] => CINEMAS;

/** One hall by id; `undefined` for an unknown one. */
export const getCinema = (hallId: string): Cinema | undefined =>
  CINEMAS.find((hall) => hall.id === hallId);

/** One showtime of one hall; `undefined` when the hall or id is unknown. */
export const findShowtime = (
  hallId: string,
  showtimeId: string,
): Showtime | undefined =>
  getCinema(hallId)?.showtimes.find((entry) => entry.id === showtimeId);

/**
 * The hall's seat map: every row letter by seat number with its hardcoded
 * occupied flag; `undefined` for an unknown hall.
 */
export const getSeatMap = (hallId: string): SeatMap | undefined => {
  const hall = getCinema(hallId);

  if (!hall) return undefined;

  const occupied = new Set(OCCUPIED_SEATS[hall.id] ?? []);
  const seats = [];

  for (let row = 0; row < hall.rows; row += 1) {
    const letter = String.fromCharCode(65 + row);

    for (let number = 1; number <= hall.seatsPerRow; number += 1) {
      const key = `${letter}${number}`;

      seats.push({ row: letter, number, occupied: occupied.has(key) });
    }
  }

  return { hallId: hall.id, seats };
};
