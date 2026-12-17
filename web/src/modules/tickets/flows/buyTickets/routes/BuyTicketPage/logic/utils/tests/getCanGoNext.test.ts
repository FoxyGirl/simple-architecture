import { describe, expect, it } from 'vitest';

import { BUY_TICKET_STEP } from '~/constants';

import { getCanGoNext } from '../getCanGoNext';

describe('getCanGoNext', () => {
  it('gates the hall step on the hall selection', () => {
    expect(
      getCanGoNext({
        step: BUY_TICKET_STEP.HALL,
        hasHall: false,
        hasShowtime: false,
        hasSeat: false,
      }),
    ).toBe(false);
    expect(
      getCanGoNext({
        step: BUY_TICKET_STEP.HALL,
        hasHall: true,
        hasShowtime: false,
        hasSeat: false,
      }),
    ).toBe(true);
  });

  it('gates the showtime step on the showtime selection', () => {
    expect(
      getCanGoNext({
        step: BUY_TICKET_STEP.SHOWTIME,
        hasHall: true,
        hasShowtime: false,
        hasSeat: false,
      }),
    ).toBe(false);
    expect(
      getCanGoNext({
        step: BUY_TICKET_STEP.SHOWTIME,
        hasHall: true,
        hasShowtime: true,
        hasSeat: false,
      }),
    ).toBe(true);
  });

  it('gates the seat step on the seat selection', () => {
    expect(
      getCanGoNext({
        step: BUY_TICKET_STEP.SEAT,
        hasHall: true,
        hasShowtime: true,
        hasSeat: false,
      }),
    ).toBe(false);
    expect(
      getCanGoNext({
        step: BUY_TICKET_STEP.SEAT,
        hasHall: true,
        hasShowtime: true,
        hasSeat: true,
      }),
    ).toBe(true);
  });

  it('never offers Next on the summary step', () => {
    expect(
      getCanGoNext({
        step: BUY_TICKET_STEP.SUMMARY,
        hasHall: true,
        hasShowtime: true,
        hasSeat: true,
      }),
    ).toBe(false);
  });
});
