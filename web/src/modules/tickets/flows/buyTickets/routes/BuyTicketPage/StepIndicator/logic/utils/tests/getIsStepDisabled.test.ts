import { describe, expect, it } from 'vitest';

import { getIsStepDisabled } from '../getIsStepDisabled';

describe('getIsStepDisabled', () => {
  it('locks every step after the hall while nothing is selected', () => {
    const flags = { hasHall: false, hasShowtime: false, hasSeat: false };

    expect(getIsStepDisabled({ stepIndex: 0, ...flags })).toBe(false);
    expect(getIsStepDisabled({ stepIndex: 1, ...flags })).toBe(true);
    expect(getIsStepDisabled({ stepIndex: 2, ...flags })).toBe(true);
    expect(getIsStepDisabled({ stepIndex: 3, ...flags })).toBe(true);
  });

  it('unlocks the first incomplete step once the earlier ones are done', () => {
    expect(
      getIsStepDisabled({
        stepIndex: 2,
        hasHall: true,
        hasShowtime: true,
        hasSeat: false,
      }),
    ).toBe(false);
  });

  it('keeps steps after the first incomplete one locked', () => {
    expect(
      getIsStepDisabled({
        stepIndex: 3,
        hasHall: true,
        hasShowtime: false,
        hasSeat: false,
      }),
    ).toBe(true);
  });

  it('locks nothing once every selection is complete', () => {
    const flags = { hasHall: true, hasShowtime: true, hasSeat: true };

    expect(getIsStepDisabled({ stepIndex: 2, ...flags })).toBe(false);
    expect(getIsStepDisabled({ stepIndex: 3, ...flags })).toBe(false);
  });
});
