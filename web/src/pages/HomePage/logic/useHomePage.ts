import { useCallback, useEffect, useRef } from 'react';

import { ALL_GENRES } from '~/constants';
import { withGenre, type SearchState } from '~/utils';

import { STATUS, type SearchStatus } from '../constants';
import type { LoadingScope } from '../types';

import { useSearchDraft } from './useSearchDraft';
import { useSearchState } from './useSearchState';
import { useSelectionActions } from './useSelectionActions';
import { useShowsRequest } from './useShowsRequest';

export const useHomePage = () => {
  const selection = useSearchState();
  const { search } = selection;

  // The request status is written by the Task coordination alone; a mount
  // whose store already carries a search starts out loading its restoration.
  const {
    runRequest,
    retry,
    abortSearch,
    lastSuccessQuery,
    status: requestStatus,
    errorMessage,
  } = useShowsRequest(search ? STATUS.LOADING : STATUS.IDLE);

  // A successful run can reveal that the requested genre does not exist; the
  // correction keeps the query and page and re-runs with the default genre.
  const runWithCorrection = useCallback(
    (next: SearchState) => {
      runRequest(next, {
        onGenreUnavailable: () => {
          runRequest(withGenre(next, ALL_GENRES));
        },
      });
    },
    [runRequest],
  );

  // The store is the single source of truth: a mount runs the selection the
  // Entity carries, so revisiting the page within a session restores its
  // results while a fresh boot starts idle. The latest selection and runner
  // are read through a ref so the effect fires exactly once, for the store
  // state the page mounted with, and `runRequest` dedupes what is applied.
  const latestRef = useRef({ selection, runRequest: runWithCorrection });

  useEffect(() => {
    latestRef.current = { selection, runRequest: runWithCorrection };
  });

  useEffect(() => {
    const latest = latestRef.current;

    latest.runRequest(latest.selection);
  }, []);

  const { applySearch, selectGenre, selectPage } = useSelectionActions({
    selection,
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

  // The results' empty-state action: clearing applies the idle selection and
  // discards the in-flight fetch.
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
    onQueryChange,
    clearQuery,
    selectGenre,
    selectPage,
    retry,
    clearSearch,
  };
};
