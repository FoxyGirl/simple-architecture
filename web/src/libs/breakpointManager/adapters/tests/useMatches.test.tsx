import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useMatches } from '../useMatches';

import { stubViewport } from './mediaQueryHarness';

const QUERY = '(min-width: 1024px)';
const OTHER_QUERY = '(min-width: 1200px)';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('useMatches', () => {
  it('returns the current match state of the query', () => {
    stubViewport({ [QUERY]: true });

    const { result } = renderHook(() => useMatches(QUERY));

    expect(result.current).toBe(true);
  });

  it('updates when the query flips', () => {
    const viewport = stubViewport({ [QUERY]: false });
    const { result } = renderHook(() => useMatches(QUERY));

    expect(result.current).toBe(false);

    viewport.setMatches(QUERY, true);

    expect(result.current).toBe(true);
  });

  it('does not resubscribe when the same query renders again', () => {
    const viewport = stubViewport({ [QUERY]: true });
    const { rerender } = renderHook(({ query }) => useMatches(query), {
      initialProps: { query: QUERY },
    });
    const matchMediaCalls = viewport.matchMedia.mock.calls.length;

    rerender({ query: QUERY });

    expect(viewport.matchMedia.mock.calls).toHaveLength(matchMediaCalls);
    expect(viewport.listenerCount(QUERY)).toBe(1);
  });

  it('moves the subscription when the query changes', () => {
    const viewport = stubViewport({ [QUERY]: true, [OTHER_QUERY]: false });
    const { result, rerender } = renderHook(({ query }) => useMatches(query), {
      initialProps: { query: QUERY },
    });

    rerender({ query: OTHER_QUERY });

    expect(result.current).toBe(false);
    expect(viewport.listenerCount(QUERY)).toBe(0);
    expect(viewport.listenerCount(OTHER_QUERY)).toBe(1);
  });
});
