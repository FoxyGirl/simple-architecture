import { describe, expect, it } from 'vitest';

import type { SeatCell } from '~/types/tickets';

import { findSeatCell } from '../findSeatCell';

const cell = (row: string, number: number, occupied: boolean): SeatCell => ({
  row,
  number,
  occupied,
});

describe('findSeatCell', () => {
  it('finds the cell a seat reference addresses', () => {
    const seats = [cell('A', 1, false), cell('A', 2, true)];

    expect(findSeatCell(seats, { row: 'A', number: 2 })).toEqual(
      cell('A', 2, true),
    );
  });

  it('returns undefined when the map holds no such seat', () => {
    expect(findSeatCell([cell('A', 1, false)], { row: 'B', number: 1 })).toBe(
      undefined,
    );
  });

  it('returns undefined for a map that is not loaded', () => {
    expect(findSeatCell(null, { row: 'A', number: 1 })).toBe(undefined);
  });
});
