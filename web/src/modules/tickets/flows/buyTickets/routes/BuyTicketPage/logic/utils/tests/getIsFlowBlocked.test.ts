import { describe, expect, it } from 'vitest';

import { getIsFlowBlocked } from '../getIsFlowBlocked';

describe('getIsFlowBlocked', () => {
  it('blocks a flow without a draft show', () => {
    expect(getIsFlowBlocked({ isDraftMissing: true, canBuyTicket: true })).toBe(
      true,
    );
  });

  it('blocks a flow with the purchase flag off', () => {
    expect(
      getIsFlowBlocked({ isDraftMissing: false, canBuyTicket: false }),
    ).toBe(true);
  });

  it('lets a drafted flow with the flag on through', () => {
    expect(
      getIsFlowBlocked({ isDraftMissing: false, canBuyTicket: true }),
    ).toBe(false);
  });
});
