import { describe, expect, it } from 'vitest';

import { getIsSeatStepEmpty } from '../getIsSeatStepEmpty';

describe('getIsSeatStepEmpty', () => {
  it('reports a complete prerequisite pair as not empty', () => {
    expect(getIsSeatStepEmpty({ hasHall: true, hasShowtime: true })).toBe(
      false,
    );
  });

  it('reports a missing hall or showtime as empty', () => {
    expect(getIsSeatStepEmpty({ hasHall: false, hasShowtime: true })).toBe(
      true,
    );
    expect(getIsSeatStepEmpty({ hasHall: true, hasShowtime: false })).toBe(
      true,
    );
    expect(getIsSeatStepEmpty({ hasHall: false, hasShowtime: false })).toBe(
      true,
    );
  });
});
