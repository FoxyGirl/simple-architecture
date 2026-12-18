import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FLASH_GUARD_DELAY_MS } from '../constants';

import { useDelayedFlag } from '../logic/useDelayedFlag';

type FlagParams = {
  value: boolean;
  delayMs: number;
};

const renderFlag = (value: boolean) =>
  renderHook((params: FlagParams) => useDelayedFlag(params), {
    initialProps: { value, delayMs: FLASH_GUARD_DELAY_MS },
  });

const rerenderWithValue = (
  rerender: (props: FlagParams) => void,
  value: boolean,
) => {
  rerender({ value, delayMs: FLASH_GUARD_DELAY_MS });
};

const advance = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

describe('useDelayedFlag', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('exposes a rising edge only after the delay elapsed', async () => {
    const { result, rerender } = renderFlag(false);

    rerenderWithValue(rerender, true);
    expect(result.current).toBe(false);

    await advance(FLASH_GUARD_DELAY_MS - 1);
    expect(result.current).toBe(false);

    await advance(1);
    expect(result.current).toBe(true);
  });

  it('exposes a falling edge immediately', async () => {
    const { result, rerender } = renderFlag(true);

    await advance(FLASH_GUARD_DELAY_MS);
    expect(result.current).toBe(true);

    rerenderWithValue(rerender, false);
    expect(result.current).toBe(false);
  });

  it('cancels a rise that ends before the delay elapsed', async () => {
    const { result, rerender } = renderFlag(true);

    rerenderWithValue(rerender, false);
    await advance(FLASH_GUARD_DELAY_MS);

    expect(result.current).toBe(false);
  });
});
