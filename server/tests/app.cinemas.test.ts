import { describe, expect, it } from 'vitest';

import { getCinemas, getSeats } from './tickets-probe';

describe('cinema catalog API', () => {
  it('GET /api/cinemas answers the hardcoded halls with their showtimes', async () => {
    const response = await getCinemas();

    expect(response.status).toBe(200);
    const { cinemas } = response.body as {
      cinemas: {
        id: string;
        name: string;
        rows: number;
        seatsPerRow: number;
        features: string[];
        showtimes: {
          id: string;
          hallId: string;
          startsAt: string;
          label: string;
        }[];
      }[];
    };

    expect(cinemas.map((hall) => hall.id)).toEqual([
      'hall-1',
      'hall-2',
      'hall-3',
    ]);
    for (const hall of cinemas) {
      expect(hall.name).not.toBe('');
      expect(hall.rows).toBeGreaterThan(0);
      expect(hall.seatsPerRow).toBeGreaterThan(0);
      expect(hall.features.length).toBeGreaterThan(0);
      expect(hall.showtimes.length).toBeGreaterThan(0);
      for (const showtime of hall.showtimes) {
        expect(showtime.hallId).toBe(hall.id);
        expect(new Date(showtime.startsAt).getTime()).not.toBeNaN();
        expect(showtime.label).not.toBe('');
      }
    }
  });

  it('GET /api/cinemas/:hallId/seats answers the full seat map with occupied flags', async () => {
    const response = await getSeats('hall-1');

    expect(response.status).toBe(200);
    const { hallId, seats } = response.body as {
      hallId: string;
      seats: { row: string; number: number; occupied: boolean }[];
    };

    expect(hallId).toBe('hall-1');
    // hall-1 is 6 rows by 10 seats per row.
    expect(seats).toHaveLength(60);
    expect(seats.filter((seat) => seat.occupied).length).toBeGreaterThan(0);
    expect(seats.filter((seat) => seat.occupied).length).toBeLessThan(60);
    expect(
      seats.find((seat) => seat.row === 'C' && seat.number === 7)?.occupied,
    ).toBe(false);
    expect(
      seats.find((seat) => seat.row === 'A' && seat.number === 4)?.occupied,
    ).toBe(true);
  });

  it('GET /api/cinemas/:hallId/seats answers 404 { error } for an unknown hall', async () => {
    const response = await getSeats('hall-9');

    expect(response.status).toBe(404);
    expect(typeof response.body.error).toBe('string');
  });
});
