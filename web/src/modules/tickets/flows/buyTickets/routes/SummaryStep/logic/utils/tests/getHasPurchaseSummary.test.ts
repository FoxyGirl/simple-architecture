import { describe, expect, it } from 'vitest';

import { getHasPurchaseSummary } from '../getHasPurchaseSummary';

const complete = {
  hasShow: true,
  hasHall: true,
  hasShowtime: true,
  hasSeats: true,
};

describe('getHasPurchaseSummary', () => {
  it('reports a complete draft', () => {
    expect(getHasPurchaseSummary(complete)).toBe(true);
  });

  it('reports an incomplete draft', () => {
    expect(getHasPurchaseSummary({ ...complete, hasSeats: false })).toBe(false);
    expect(getHasPurchaseSummary({ ...complete, hasShow: false })).toBe(false);
  });
});
