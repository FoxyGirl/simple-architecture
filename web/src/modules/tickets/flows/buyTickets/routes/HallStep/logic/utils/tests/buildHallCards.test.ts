import { describe, expect, it } from 'vitest';

import type { Cinema } from '~/types/tickets';

import { buildHallCards } from '../buildHallCards';

const cinema: Cinema = {
  id: 'c1',
  name: 'Red Hall',
  rows: 6,
  seatsPerRow: 8,
  features: ['IMAX'],
  showtimes: [],
};

describe('buildHallCards', () => {
  it('narrows the hall and derives the seat-count meta', () => {
    expect(buildHallCards({ cinemas: [cinema], selectedHallId: null })).toEqual(
      [
        {
          id: 'c1',
          name: 'Red Hall',
          meta: '6 rows · 48 seats',
          features: ['IMAX'],
          isSelected: false,
        },
      ],
    );
  });

  it('marks the stored selection', () => {
    const cards = buildHallCards({
      cinemas: [cinema, { ...cinema, id: 'c2' }],
      selectedHallId: 'c2',
    });

    expect(cards.map((card) => card.isSelected)).toEqual([false, true]);
  });

  it('builds an empty list without halls', () => {
    expect(buildHallCards({ cinemas: [], selectedHallId: 'c1' })).toEqual([]);
  });
});
