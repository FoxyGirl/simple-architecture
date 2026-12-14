import { describe, expect, it } from 'vitest';

import { isFailed } from '../request-state/isFailed';
import { isReady } from '../request-state/isReady';

describe('isReady', () => {
  it('reports a finished request without an error as ready', () => {
    expect(isReady({ isLoading: false, isError: false })).toBe(true);
  });

  it('keeps loading and failed requests not ready', () => {
    expect(isReady({ isLoading: true, isError: false })).toBe(false);
    expect(isReady({ isLoading: false, isError: true })).toBe(false);
  });
});

describe('isFailed', () => {
  it('reports a finished request with an error as failed', () => {
    expect(isFailed({ isLoading: false, isError: true })).toBe(true);
  });

  it('keeps loading and successful requests not failed', () => {
    expect(isFailed({ isLoading: true, isError: true })).toBe(false);
    expect(isFailed({ isLoading: false, isError: false })).toBe(false);
  });
});
