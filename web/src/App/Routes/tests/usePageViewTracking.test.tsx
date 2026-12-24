import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';

import { usePageViewTracking } from '../logic/usePageViewTracking';

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const route = { pathname: '/' };

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useLocation: () => route };
});

const trackPageView = vi.mocked(analytics.trackPageView);

describe('usePageViewTracking', () => {
  beforeEach(() => {
    trackPageView.mockClear();
    route.pathname = '/';
  });

  afterEach(cleanup);

  it('records the first render as a page view', () => {
    renderHook(() => usePageViewTracking());

    expect(trackPageView).toHaveBeenCalledTimes(1);
    expect(trackPageView).toHaveBeenCalledWith('/');
  });

  it('records every route change with the new path', () => {
    const view = renderHook(() => usePageViewTracking());

    route.pathname = '/favorites';
    view.rerender();

    expect(trackPageView).toHaveBeenCalledTimes(2);
    expect(trackPageView).toHaveBeenLastCalledWith('/favorites');
  });

  it('stays silent while the path does not change', () => {
    const view = renderHook(() => usePageViewTracking());

    view.rerender();
    view.rerender();

    expect(trackPageView).toHaveBeenCalledTimes(1);
  });
});
