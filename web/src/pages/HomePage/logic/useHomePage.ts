import { useCallback } from 'react';

import { ALL_GENRES } from '~/constants';
import { withGenre, type SearchState } from '~/utils';

import { STATUS, type SearchStatus } from '../constants';
import type { LoadingScope } from '../types';

import { useSearchDraft } from './useSearchDraft';
import { useSearchState } from './useSearchState';
import { useSelectionActions } from './useSelectionActions';
import { useShowFavorites } from './useShowFavorites';
import { useShowsRequest } from './useShowsRequest';
import { useSyncUrl, useUrlSync } from './useUrlSync';

export const useHomePage = () => {
  const selection = useSearchState();
  const { search } = selection;

  // The request status is written by the Task coordination alone; a boot
  // whose store already carries a search starts out loading its restoration.
  const {
    runRequest,
    retry,
    abortSearch,
    lastSuccessQuery,
    status: requestStatus,
    errorMessage,
  } = useShowsRequest(search ? STATUS.LOADING : STATUS.IDLE);

  const syncUrl = useSyncUrl();

  // A successful run can reveal that the requested genre does not exist; the
  // correction keeps the query and page and replaces the genre parameter.
  const runWithCorrection = useCallback(
    (next: SearchState) => {
      runRequest(next, {
        onGenreUnavailable: () => {
          const corrected = withGenre(next, ALL_GENRES);

          syncUrl(corrected, 'replace');
          runRequest(corrected);
        },
      });
    },
    [runRequest, syncUrl],
  );

  // The URL is secondary: it seeds the store on mount and on history
  // navigation; every interaction writes it explicitly through `syncUrl`.
  useUrlSync({ selection, runRequest: runWithCorrection });

  const { applySearch, selectGenre, selectPage } = useSelectionActions({
    selection,
    syncUrl,
    runRequest: runWithCorrection,
  });

  // The search field is a controlled presentational component: the draft,
  // its debounce, the focus handling and the unmount abort all live at
  // Presenter level. The pending draft is `null` while the field shows the
  // applied store search; otherwise it owns the screen — a non-empty draft is
  // inevitably going to be requested (loading), an empty one is the idle
  // state. With no draft the applied search decides: no search is idle, a
  // search shows the outcome of its request.
  const { query, draft, inputRef, onQueryChange, clearQuery } = useSearchDraft({
    search,
    applySearch,
    abortSearch,
  });

  let status: SearchStatus = search ? requestStatus : STATUS.IDLE;
  if (draft !== null) {
    status = draft ? STATUS.LOADING : STATUS.IDLE;
  }

  // Which part of the screen the loading replaces: the same query as the
  // stored page means only the selection (genre/page) changed, so the head,
  // filters and pagination stay and only the cards are swapped. A different
  // query invalidates the whole results block.
  let loadingScope: LoadingScope | null = null;
  if (status === STATUS.LOADING) {
    // The store search is the query of every request the page issues; a
    // pending draft is the query the next one is about to carry.
    const pendingQuery = draft ?? search;

    loadingScope = pendingQuery === lastSuccessQuery ? 'cards' : 'full';
  }

  const { favoritesButton } = useShowFavorites();

  // The results' empty-state action: clearing applies the idle selection,
  // discards the in-flight fetch and drops the URL parameter with a replace.
  const clearSearch = () => {
    abortSearch();
    applySearch('');
  };

  return {
    status,
    loadingScope,
    errorMessage,
    query,
    inputRef,
    favoritesButton,
    onQueryChange,
    clearQuery,
    selectGenre,
    selectPage,
    retry,
    clearSearch,
  };
};
