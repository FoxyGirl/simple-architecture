import { describe, expect, it, vi } from 'vitest';

import { firstMatching } from '../firstMatching';

describe('firstMatching', () => {
  it('returns the value of the first true branch', () => {
    expect(
      firstMatching([
        [false, () => 'first'],
        [true, () => 'second'],
        [true, () => 'third'],
      ]),
    ).toBe('second');
  });

  it('evaluates only the first matching branch', () => {
    const inactive = vi.fn(() => 'inactive');

    expect(
      firstMatching([
        [false, inactive],
        [true, () => 'active'],
      ]),
    ).toBe('active');
    expect(inactive).not.toHaveBeenCalled();
  });

  it('returns null when no branch matches', () => {
    expect(firstMatching([[false, () => 'first']])).toBeNull();
    expect(firstMatching([])).toBeNull();
  });
});
