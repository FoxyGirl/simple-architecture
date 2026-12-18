import { describe, expect, it } from 'vitest';

import { getIsPastVisit } from '../getIsPastVisit';

const NOW = Date.parse('2026-12-18T12:00:00.000Z');

describe('getIsPastVisit', () => {
  it('answers false for a showtime in the future', () => {
    expect(
      getIsPastVisit({ startsAt: '2026-12-19T18:30:00.000Z', now: NOW }),
    ).toBe(false);
  });

  it('answers true for a showtime in the past', () => {
    expect(
      getIsPastVisit({ startsAt: '2026-12-16T20:00:00.000Z', now: NOW }),
    ).toBe(true);
  });

  it('answers false when the showtime starts exactly now', () => {
    expect(
      getIsPastVisit({ startsAt: '2026-12-18T12:00:00.000Z', now: NOW }),
    ).toBe(false);
  });
});
