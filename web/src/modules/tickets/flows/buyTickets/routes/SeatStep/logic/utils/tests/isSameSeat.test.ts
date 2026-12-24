import { describe, expect, it } from 'vitest';

import { isSameSeat } from '../isSameSeat';

describe('isSameSeat', () => {
  it('matches an identical address', () => {
    expect(isSameSeat({ row: 'A', number: 3 }, { row: 'A', number: 3 })).toBe(
      true,
    );
  });

  it('distinguishes a different number in the same row', () => {
    expect(isSameSeat({ row: 'A', number: 3 }, { row: 'A', number: 4 })).toBe(
      false,
    );
  });

  it('distinguishes the same number in a different row', () => {
    expect(isSameSeat({ row: 'A', number: 3 }, { row: 'B', number: 3 })).toBe(
      false,
    );
  });
});
