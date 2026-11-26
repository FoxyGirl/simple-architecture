import { useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  isSameSearchState,
  parseSearchState,
  serializeSearchState,
  type SearchState,
} from '~/utils';

export type UrlSyncMode = 'push' | 'replace';

type UseUrlSyncParams = {
  selection: SearchState;
  runRequest: (next: SearchState) => void;
};

/** The explicit URL write that mirrors a store selection change. */
export const useSyncUrl = () => {
  const [, setSearchParams] = useSearchParams();

  return useCallback(
    (next: SearchState, mode: UrlSyncMode) => {
      setSearchParams(serializeSearchState(next), {
        replace: mode === 'replace',
      });
    },
    [setSearchParams],
  );
};

/**
 * The URL -> store direction: runs the selection the URL describes when the
 * page mounts or history navigation changes it. The effect listens only to
 * the URL, so a store write the Presenter made first is never reverted by a
 * router update that lands a render later; `runRequest` dedupes the state the
 * page already applied. The latest selection and runner are read through a ref
 * so the effect never fires for a store change on its own.
 */
export const useUrlSync = ({ selection, runRequest }: UseUrlSyncParams) => {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.toString();
  const latestRef = useRef({ selection, runRequest });

  useEffect(() => {
    latestRef.current = { selection, runRequest };
  });

  useEffect(() => {
    const latest = latestRef.current;
    const fromUrl = parseSearchState(urlSearch);

    latest.runRequest(
      isSameSearchState(fromUrl, latest.selection) ? latest.selection : fromUrl,
    );
  }, [urlSearch]);
};
