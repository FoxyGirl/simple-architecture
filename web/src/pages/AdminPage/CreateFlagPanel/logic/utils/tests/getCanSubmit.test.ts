import { describe, expect, it } from 'vitest';

import { getCanSubmit } from '../getCanSubmit';

describe('getCanSubmit', () => {
  it('submits a non-blank name while no write is in flight', () => {
    expect(
      getCanSubmit({ name: 'isNeonCardsEnabled', isSubmitting: false }),
    ).toBe(true);
  });

  it('does not submit a blank or whitespace-only name', () => {
    expect(getCanSubmit({ name: '', isSubmitting: false })).toBe(false);
    expect(getCanSubmit({ name: '   ', isSubmitting: false })).toBe(false);
  });

  it('does not submit while a write is in flight', () => {
    expect(
      getCanSubmit({ name: 'isNeonCardsEnabled', isSubmitting: true }),
    ).toBe(false);
  });
});
