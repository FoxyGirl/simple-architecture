import { describe, expect, it } from 'vitest';

import { BUY_TICKET_STEP } from '~/constants';

import { getPurchaseStepGuardPath } from '../getPurchaseStepGuardPath';

const params = {
  showId: 11,
  hasHall: true,
  hasShowtime: true,
  hasSeat: true,
};

describe('getPurchaseStepGuardPath', () => {
  it('redirects to the hall when the draft has no hall', () => {
    expect(
      getPurchaseStepGuardPath({
        ...params,
        targetStep: BUY_TICKET_STEP.SUMMARY,
        hasHall: false,
      }),
    ).toBe('/buy-ticket/11/hall');
  });

  it('redirects to the showtime when the draft has no showtime', () => {
    expect(
      getPurchaseStepGuardPath({
        ...params,
        targetStep: BUY_TICKET_STEP.SEAT,
        hasShowtime: false,
      }),
    ).toBe('/buy-ticket/11/showtime');
  });

  it('asks the summary for a seat, but not the seat step itself', () => {
    expect(
      getPurchaseStepGuardPath({
        ...params,
        targetStep: BUY_TICKET_STEP.SEAT,
        hasSeat: false,
      }),
    ).toBeNull();
    expect(
      getPurchaseStepGuardPath({
        ...params,
        targetStep: BUY_TICKET_STEP.SUMMARY,
        hasSeat: false,
      }),
    ).toBe('/buy-ticket/11/seat');
  });

  it('stays put on a complete draft and without a draft show', () => {
    expect(
      getPurchaseStepGuardPath({
        ...params,
        targetStep: BUY_TICKET_STEP.SUMMARY,
      }),
    ).toBeNull();
    expect(
      getPurchaseStepGuardPath({
        ...params,
        showId: null,
        targetStep: BUY_TICKET_STEP.SUMMARY,
        hasHall: false,
      }),
    ).toBeNull();
  });
});
