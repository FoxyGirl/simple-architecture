import { describe, expect, it } from 'vitest';

import { formatSeatCountLabel } from '../formatSeatCountLabel';

describe('formatSeatCountLabel', () => {
  it('uses the singular form for one seat', () => {
    expect(formatSeatCountLabel(1)).toBe('1 seat selected');
  });

  it('uses the plural form for several seats', () => {
    expect(formatSeatCountLabel(3)).toBe('3 seats selected');
  });

  it('uses the plural form for an empty selection', () => {
    expect(formatSeatCountLabel(0)).toBe('0 seats selected');
  });
});
