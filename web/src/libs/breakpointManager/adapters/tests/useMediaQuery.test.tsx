import { cleanup, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useMediaQuery } from '../useMediaQuery';

import { stubViewport } from './mediaQueryHarness';

const DESKTOP_QUERY = '(min-width: 1024px)';
const MOBILE_QUERY = '(max-width: 767px)';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('useMediaQuery', () => {
  it('reports whether the given query currently matches', () => {
    stubViewport({ [DESKTOP_QUERY]: true, [MOBILE_QUERY]: false });

    const desktop = renderHook(() => useMediaQuery(DESKTOP_QUERY));
    const mobile = renderHook(() => useMediaQuery(MOBILE_QUERY));

    expect(desktop.result.current).toEqual({ isMediaQuery: true });
    expect(mobile.result.current).toEqual({ isMediaQuery: false });
  });

  it('updates when the query flips', () => {
    const viewport = stubViewport({ [DESKTOP_QUERY]: false });
    const { result } = renderHook(() => useMediaQuery(DESKTOP_QUERY));

    expect(result.current).toEqual({ isMediaQuery: false });

    viewport.setMatches(DESKTOP_QUERY, true);

    expect(result.current).toEqual({ isMediaQuery: true });
  });

  it('subscribes to the query it is given', () => {
    const custom = '(min-width: 1200px)';
    const viewport = stubViewport({ [custom]: true });

    const { result } = renderHook(() => useMediaQuery(custom));

    expect(result.current).toEqual({ isMediaQuery: true });
    expect(viewport.listenerCount(custom)).toBe(1);
  });

  it('shares one change listener between consumers of the same query', () => {
    const viewport = stubViewport({ [DESKTOP_QUERY]: false });

    renderHook(() => useMediaQuery(DESKTOP_QUERY));
    renderHook(() => useMediaQuery(DESKTOP_QUERY));

    expect(viewport.listenerCount(DESKTOP_QUERY)).toBe(1);
  });

  it('returns false on the server', () => {
    const Probe = () => {
      const { isMediaQuery } = useMediaQuery(DESKTOP_QUERY);

      return <span>{String(isMediaQuery)}</span>;
    };

    expect(renderToString(<Probe />)).toBe('<span>false</span>');
  });
});
