import { useCallback, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import {
  selectGenresError,
  selectShowsError,
  selectSearchState,
} from '~/store/shows';
import { withSearch } from '~/utils';

import { STATUS, type SearchStatus } from '../constants';

import { useSearchDraft } from './useSearchDraft';
import { useShowsRequest } from './useShowsRequest';

export const useHomePage = () => {
  const selection = useSelector(selectSearchState);
  const { search } = selection;
  // A query-level run loads the page and its genre list in parallel; either
  // failure surfaces as the page error, and the retry re-runs both.
  const showsError = useSelector(selectShowsError);
  const genresError = useSelector(selectGenresError);
  const errorMessage = showsError ?? genresError;

  // The Task writes the request error into the Entity; the page only derives
  // its presentation status from it, the loading flag stays local.
  const {
    runRequest,
    retry: retrySelection,
    abortSearch,
    isLoading,
  } = useShowsRequest(Boolean(search));

  // The store is the single source of truth: a mount runs the selection the
  // Entity carries, so revisiting the page within a session restores its
  // results while a fresh boot starts idle. The latest selection and runner
  // are read through a ref so the effect fires exactly once, for the store
  // state the page mounted with, and `runRequest` dedupes what is applied.
  const latestRef = useRef({ selection, runRequest });

  useEffect(() => {
    latestRef.current = { selection, runRequest };
  });

  useEffect(() => {
    const latest = latestRef.current;

    latest.runRequest(latest.selection);
  }, []);

  // A query edit invalidates the previous genre and page.
  const applySearch = useCallback(
    (value: string) => {
      runRequest(withSearch(selection, value));
    },
    [selection, runRequest],
  );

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

  const getSearchStatus = (): SearchStatus => {
    if (draft === '' || (draft === null && !search)) {
      return STATUS.IDLE;
    }
    if (draft || isLoading) {
      return STATUS.LOADING;
    }
    if (errorMessage) {
      return STATUS.ERROR;
    }
    return STATUS.SUCCESS;
  };

  const status = getSearchStatus();

  // The results' empty-state action: clearing applies the idle selection and
  // discards the in-flight fetch.
  const clearSearch = () => {
    abortSearch();
    applySearch('');
  };

  return {
    status,
    query,
    inputRef,
    onQueryChange,
    clearQuery,
    retry: () => retrySelection(selection),
    clearSearch,
  };
};
