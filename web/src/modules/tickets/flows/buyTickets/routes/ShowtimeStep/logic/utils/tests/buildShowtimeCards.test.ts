import { describe, expect, it } from 'vitest';

import type { Showtime } from '~/types/tickets';

import { buildShowtimeCards } from '../buildShowtimeCards';

const showtime = (id: string, label: string): Showtime => ({
  id,
  hallId: 'hall-1',
  startsAt: '2026-12-19T15:00:00.000Z',
  label,
});

describe('buildShowtimeCards', () => {
  it('splits the label and keeps the id', () => {
    expect(
      buildShowtimeCards({
        showtimes: [showtime('s1', 'Sat, Dec 19 · 15:00')],
        selectedShowtimeId: null,
      }),
    ).toEqual([
      {
        id: 's1',
        dayLabel: 'Sat, Dec 19',
        timeLabel: '15:00',
        isSelected: false,
      },
    ]);
  });

  it('marks the stored selection', () => {
    const cards = buildShowtimeCards({
      showtimes: [
        showtime('s1', 'Sat, Dec 19 · 15:00'),
        showtime('s2', '18:30'),
      ],
      selectedShowtimeId: 's2',
    });

    expect(cards.map((card) => card.isSelected)).toEqual([false, true]);
  });

  it('builds an empty list without showtimes', () => {
    expect(
      buildShowtimeCards({ showtimes: [], selectedShowtimeId: 's1' }),
    ).toEqual([]);
  });
});
