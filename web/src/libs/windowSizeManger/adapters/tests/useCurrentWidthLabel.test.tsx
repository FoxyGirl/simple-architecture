import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getDesktopQuery, getLabelQueries } from '../../core/breakpoints';
import { getCurrentWidthLabel } from '../getCurrentWidthLabel';
import { useCurrentWidthLabel } from '../useCurrentWidthLabel';
import { useIsDesktop } from '../useIsDesktop';

import { stubViewport } from './mediaQueryHarness';
import { setInnerWidth } from './windowSizeHarness';

const resizeCalls = (calls: ReadonlyArray<readonly unknown[]>) =>
  calls.filter(([type]) => type === 'resize');

const renderLabelHooks = (count: number) =>
  Array.from({ length: count }, () => renderHook(() => useCurrentWidthLabel()));

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('useCurrentWidthLabel', () => {
  it('does not listen to resize events', () => {
    stubViewport({ [getLabelQueries().lg]: true });
    setInnerWidth(800);

    const addListener = vi.spyOn(window, 'addEventListener');

    renderLabelHooks(3);

    expect(resizeCalls(addListener.mock.calls)).toHaveLength(0);
  });

  it('subscribes once per label query for all consumers', () => {
    const viewport = stubViewport({ [getLabelQueries().lg]: true });
    setInnerWidth(800);

    renderLabelHooks(3);

    Object.values(getLabelQueries()).forEach((query) => {
      expect(viewport.listenerCount(query)).toBe(1);
    });
  });

  it('shares the desktop query listener with useIsDesktop', () => {
    const viewport = stubViewport({ [getLabelQueries().xl]: true });
    setInnerWidth(1200);

    renderHook(() => useCurrentWidthLabel());
    renderHook(() => useIsDesktop());

    expect(viewport.listenerCount(getDesktopQuery())).toBe(1);
  });

  it('updates every consumer when a label boundary is crossed', () => {
    const viewport = stubViewport({ [getLabelQueries().lg]: true });
    setInnerWidth(800);

    const hooks = renderLabelHooks(3);

    hooks.forEach((hook) => expect(hook.result.current).toBe('lg'));

    setInnerWidth(1200);
    viewport.setMatches(getLabelQueries().lg, false);
    viewport.setMatches(getLabelQueries().xl, true);

    hooks.forEach((hook) => expect(hook.result.current).toBe('xl'));
  });
});

describe('getCurrentWidthLabel boundaries', () => {
  it.each([
    [320, 'xs'],
    [321, 'sm'],
    [639, 'sm'],
    [640, 'md'],
    [767, 'md'],
    [768, 'lg'],
    [1023, 'lg'],
    [1024, 'xl'],
  ] as const)('labels a %ipx viewport as %s', (width, label) => {
    setInnerWidth(width);

    expect(getCurrentWidthLabel()).toBe(label);
  });
});
