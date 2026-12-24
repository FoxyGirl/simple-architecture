import { describe, expect, it } from 'vitest';

import { getIsSeatSelected } from '../getIsSeatSelected';

describe('getIsSeatSelected', () => {
  it('reports a seat the draft carries', () => {
    expect(
      getIsSeatSelected(
        [
          { row: 'A', number: 1 },
          { row: 'C', number: 7 },
        ],
        { row: 'C', number: 7 },
      ),
    ).toBe(true);
  });

  it('reports a seat outside the draft', () => {
    expect(
      getIsSeatSelected([{ row: 'A', number: 1 }], { row: 'A', number: 2 }),
    ).toBe(false);
  });

  it('reports false for an empty draft', () => {
    expect(getIsSeatSelected([], { row: 'A', number: 1 })).toBe(false);
  });
});
