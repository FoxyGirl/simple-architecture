import { describe, expect, it } from 'vitest';

import { isAbortError } from '../isAbortError';

describe('isAbortError', () => {
  it('recognizes the AbortError shape a cancelled fetch throws', () => {
    expect(
      isAbortError(Object.assign(new Error('aborted'), { name: 'AbortError' })),
    ).toBe(true);
  });

  it('rejects other errors', () => {
    expect(isAbortError(new Error('boom'))).toBe(false);
  });

  it('rejects non-objects and null', () => {
    expect(isAbortError(null)).toBe(false);
    expect(isAbortError('AbortError')).toBe(false);
    expect(isAbortError(undefined)).toBe(false);
  });
});
