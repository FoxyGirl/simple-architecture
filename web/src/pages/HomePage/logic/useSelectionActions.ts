import { useCallback } from 'react';

import { withGenre, withPage, withSearch, type SearchState } from '~/utils';

import type { UrlSyncMode } from './useUrlSync';

type UseSelectionActionsParams = {
  selection: SearchState;
  syncUrl: (next: SearchState, mode: UrlSyncMode) => void;
  runRequest: (next: SearchState) => void;
};

/**
 * The interactions that change the selection: each computes the next state
 * with the shared transition, mirrors it into the URL with the history
 * semantics of that interaction — a debounced search replaces, a genre or page
 * change pushes — and runs it through the selection Task.
 */
export const useSelectionActions = ({
  selection,
  syncUrl,
  runRequest,
}: UseSelectionActionsParams) => {
  const applySearch = useCallback(
    (value: string) => {
      const next = withSearch(selection, value);

      syncUrl(next, 'replace');
      runRequest(next);
    },
    [selection, syncUrl, runRequest],
  );

  const selectGenre = (nextGenre: string) => {
    const next = withGenre(selection, nextGenre);

    syncUrl(next, 'push');
    runRequest(next);
  };

  const selectPage = (nextPage: number) => {
    const next = withPage(selection, nextPage);

    syncUrl(next, 'push');
    runRequest(next);
  };

  return { applySearch, selectGenre, selectPage };
};
