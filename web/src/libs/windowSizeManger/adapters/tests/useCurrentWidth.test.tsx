import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCurrentWidth } from '../useCurrentWidth';

import { flushFrame, setInnerWidth } from './windowSizeHarness';

const resizeCalls = (calls: ReadonlyArray<readonly unknown[]>) =>
  calls.filter(([type]) => type === 'resize');

const renderWidthHooks = (count: number) =>
  Array.from({ length: count }, () => renderHook(() => useCurrentWidth()));

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('useCurrentWidth', () => {
  it('uses a single resize listener for three components', () => {
    const addListener = vi.spyOn(window, 'addEventListener');

    renderWidthHooks(3);

    expect(resizeCalls(addListener.mock.calls)).toHaveLength(1);
  });

  it('updates every consumer to the latest width of a burst', async () => {
    setInnerWidth(1000);

    const hooks = renderWidthHooks(3);

    await act(async () => {
      setInnerWidth(1100);
      window.dispatchEvent(new Event('resize'));
      setInnerWidth(1300);
      window.dispatchEvent(new Event('resize'));
      setInnerWidth(1500);
      window.dispatchEvent(new Event('resize'));
      await flushFrame();
    });

    hooks.forEach((hook) => expect(hook.result.current).toBe(1500));
  });

  it('detaches the listener after every consumer unmounts', () => {
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const hooks = renderWidthHooks(3);

    hooks.forEach((hook) => hook.unmount());

    expect(resizeCalls(removeListener.mock.calls)).toHaveLength(1);
  });
});
