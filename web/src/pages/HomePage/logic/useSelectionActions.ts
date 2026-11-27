import { useCallback } from 'react';

import { withGenre, withPage, withSearch, type SearchState } from '~/utils';

type UseSelectionActionsParams = {
  selection: SearchState;
  runRequest: (next: SearchState) => void;
};

/**
 * The interactions that change the selection: each computes the next state
 * with the shared transition and runs it through the selection Task, which
 * writes the store — the single source of truth for the applied selection.
 */
export const useSelectionActions = ({
  selection,
  runRequest,
}: UseSelectionActionsParams) => {
  const applySearch = useCallback(
    (value: string) => {
      runRequest(withSearch(selection, value));
    },
    [selection, runRequest],
  );

  const selectGenre = (nextGenre: string) => {
    runRequest(withGenre(selection, nextGenre));
  };

  const selectPage = (nextPage: number) => {
    runRequest(withPage(selection, nextPage));
  };

  return { applySearch, selectGenre, selectPage };
};
