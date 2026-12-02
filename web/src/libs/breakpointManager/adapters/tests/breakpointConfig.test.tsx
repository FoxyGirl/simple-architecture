import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  configureBreakpoints,
  getDesktopQuery,
  getLabelQueries,
  resetBreakpoints,
} from '../../core/breakpoints';
import { useCurrentWidthLabel } from '../useCurrentWidthLabel';
import { useIsDesktop } from '../useIsDesktop';
import { useMediaQuery } from '../useMediaQuery';

import { stubViewport } from './mediaQueryHarness';
import { setInnerWidth } from './windowSizeHarness';

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  resetBreakpoints();
});

describe('configured breakpoints', () => {
  it('moves the desktop boundary for useIsDesktop', () => {
    configureBreakpoints({ xl: 1200 });
    const query = getDesktopQuery();
    const viewport = stubViewport({ [query]: false });
    const { result } = renderHook(() => useIsDesktop());

    expect(query).toBe('(min-width: 1200px)');
    expect(result.current).toBe(false);

    viewport.setMatches(query, true);

    expect(result.current).toBe(true);
  });

  it('moves the label boundaries for useCurrentWidthLabel', () => {
    configureBreakpoints({ xl: 1200 });
    const queries = getLabelQueries();
    const viewport = stubViewport({ [queries.lg]: true });
    setInnerWidth(1100);

    const { result } = renderHook(() => useCurrentWidthLabel());

    expect(result.current).toBe('lg');

    setInnerWidth(1300);
    viewport.setMatches(queries.lg, false);
    viewport.setMatches(queries.xl, true);

    expect(result.current).toBe('xl');
  });

  it('uses the query derived from the configured breakpoints', () => {
    configureBreakpoints({ xl: 1200 });
    const query = getDesktopQuery();
    const viewport = stubViewport({ [query]: false });

    const { result } = renderHook(() => useMediaQuery(query));

    expect(query).toBe('(min-width: 1200px)');
    expect(result.current.isMediaQuery).toBe(false);

    viewport.setMatches(query, true);

    expect(result.current.isMediaQuery).toBe(true);
  });

  it('uses an explicit query independent of the config', () => {
    configureBreakpoints({ xl: 1200 });
    const custom = '(min-width: 900px)';
    stubViewport({ [custom]: true });

    const { result } = renderHook(() => useMediaQuery(custom));

    expect(result.current.isMediaQuery).toBe(true);
  });
});
