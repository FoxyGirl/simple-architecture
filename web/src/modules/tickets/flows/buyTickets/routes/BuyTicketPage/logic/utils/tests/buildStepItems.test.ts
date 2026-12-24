import { describe, expect, it } from 'vitest';

import { BUY_TICKET_STEP } from '~/constants';

import { buildStepItems } from '../buildStepItems';

const complete = { hasHall: true, hasShowtime: true, hasSeat: true };

describe('buildStepItems', () => {
  it('maps the flow vocabulary into ordered items', () => {
    const items = buildStepItems({
      currentStep: BUY_TICKET_STEP.HALL,
      ...complete,
    });

    expect(items.map((item) => item.label)).toEqual([
      'Hall',
      'Showtime',
      'Seat',
      'Summary',
    ]);
    expect(items[0]?.numberLabel).toBe('1');
    expect(items[0]?.hasConnector).toBe(false);
    expect(items[1]?.hasConnector).toBe(true);
  });

  it('marks the steps around the current one', () => {
    const items = buildStepItems({
      currentStep: BUY_TICKET_STEP.SEAT,
      ...complete,
    });

    expect(items.map((item) => item.isDone)).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(items.map((item) => item.isCurrent)).toEqual([
      false,
      false,
      true,
      false,
    ]);
    expect(items.map((item) => item.isConnectorDone)).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it('locks every step after the first incomplete one', () => {
    const items = buildStepItems({
      currentStep: BUY_TICKET_STEP.HALL,
      hasHall: false,
      hasShowtime: false,
      hasSeat: false,
    });

    expect(items.map((item) => item.isDisabled)).toEqual([
      false,
      true,
      true,
      true,
    ]);
  });
});
