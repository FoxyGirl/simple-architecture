import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

import { parsePageParam } from '~/utils';

export type UrlSyncMode = 'push' | 'replace';

/** The explicit URL write of the requested page (page 1 omits the parameter). */
export const useSyncFavoritesUrl = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  return useCallback(
    (page: number, mode: UrlSyncMode) => {
      const params = new URLSearchParams(searchParams);

      if (page > 1) {
        params.set('page', String(page));
      } else {
        params.delete('page');
      }

      setSearchParams(params, {
        replace: mode === 'replace',
        // Writes carry the current navigation state, so "Back to Home"
        // survives a page change.
        state: location.state,
      });
    },
    [searchParams, setSearchParams, location.state],
  );
};

type UseFavoritesUrlSyncParams = {
  page: number;
  runPage: (nextPage: number) => void;
};

/**
 * The URL -> store direction: runs the page the URL describes when the page
 * mounts or history navigation changes it. The effect listens only to the
 * parsed URL page, so a store write the Presenter made first is never
 * reverted by a router update that lands a render later; `runPage` dedupes
 * the page already loaded. The latest page and runner are read through a ref
 * so the effect never fires for a store change on its own.
 */
export const useFavoritesUrlSync = ({
  page,
  runPage,
}: UseFavoritesUrlSyncParams) => {
  const [searchParams] = useSearchParams();
  const urlPage = parsePageParam(searchParams.get('page'));
  const latestRef = useRef({ page, runPage });

  useEffect(() => {
    latestRef.current = { page, runPage };
  });

  useEffect(() => {
    const latest = latestRef.current;

    latest.runPage(latest.page === urlPage ? latest.page : urlPage);
  }, [urlPage]);
};
