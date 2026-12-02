import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getDesktopQuery } from '../../core/breakpoints';
import { useIsDesktop } from '../useIsDesktop';

import { stubViewport } from './mediaQueryHarness';
import { setInnerWidth } from './windowSizeHarness';

const resizeCalls = (calls: ReadonlyArray<readonly unknown[]>) =>
  calls.filter(([type]) => type === 'resize');

const renderDesktopHooks = (count: number) =>
  Array.from({ length: count }, () => renderHook(() => useIsDesktop()));

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('useIsDesktop', () => {
  it('does not listen to resize events', () => {
    stubViewport({ [getDesktopQuery()]: false });
    const addListener = vi.spyOn(window, 'addEventListener');

    renderDesktopHooks(3);

    expect(resizeCalls(addListener.mock.calls)).toHaveLength(0);
  });

  it('uses one change listener for three components', () => {
    const viewport = stubViewport({ [getDesktopQuery()]: false });

    renderDesktopHooks(3);

    expect(viewport.listenerCount(getDesktopQuery())).toBe(1);
  });

  it('updates every consumer when the viewport crosses the breakpoint', () => {
    const viewport = stubViewport({ [getDesktopQuery()]: false });

    const hooks = renderDesktopHooks(3);

    hooks.forEach((hook) => expect(hook.result.current).toBe(false));

    viewport.setMatches(getDesktopQuery(), true);

    hooks.forEach((hook) => expect(hook.result.current).toBe(true));

    viewport.setMatches(getDesktopQuery(), false);

    hooks.forEach((hook) => expect(hook.result.current).toBe(false));
  });

  it('trusts the media query over window.innerWidth', () => {
    const viewport = stubViewport({ [getDesktopQuery()]: true });
    setInnerWidth(800);

    const { result } = renderHook(() => useIsDesktop());

    expect(result.current).toBe(true);

    setInnerWidth(1200);
    viewport.setMatches(getDesktopQuery(), false);

    expect(result.current).toBe(false);
  });

  it('detaches the change listener after every consumer unmounts', () => {
    const viewport = stubViewport({ [getDesktopQuery()]: true });
    const hooks = renderDesktopHooks(3);

    hooks.forEach((hook) => hook.unmount());

    expect(viewport.listenerCount(getDesktopQuery())).toBe(0);
  });
});
