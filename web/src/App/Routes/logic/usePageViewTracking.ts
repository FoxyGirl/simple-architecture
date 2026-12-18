import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import { trackPageView } from '~/libs/analytics';

/**
 * The page-view tracking aspect of the Routes presenter: every route change
 * records one page-view event with the new pathname, the first render
 * included. The ref guard mirrors the `useRoutes` restore precedent — the
 * StrictMode double-mount (and a plain re-render on the same path) records
 * the visible route exactly once. Fire-and-forget: the analytics domain
 * never throws, so this hook can never break rendering.
 */
export const usePageViewTracking = (): void => {
  const { pathname } = useLocation();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (lastTrackedPath.current === pathname) return;

    lastTrackedPath.current = pathname;
    trackPageView(pathname);
  }, [pathname]);
};
