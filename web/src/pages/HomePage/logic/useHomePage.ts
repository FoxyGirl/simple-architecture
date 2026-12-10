import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { HOME_PATH, STATUS } from '~/constants';
import {
  selectGenresError,
  selectShowsError,
  selectSearchState,
} from '~/store/shows';
import { toSearchParams, withSearch } from '~/utils';

import type { SearchStatus } from '../types';

import { initialGetShows } from './tasks/initialGetShows';
import { useSearchDraft } from './useSearchDraft';
import { useShowsRequest } from './useShowsRequest';

export const useHomePage = () => {
  const selection = useSelector(selectSearchState);
  const { search } = selection;

  // URL reflection of the current page state: while the component is mounted,
  // any change to the selection updates the query string.
  // The address bar follows the state (store), but never the other way around.
  useEffect(() => {
    window.history.replaceState(
      null,
      '',
      `${HOME_PATH}${toSearchParams(selection)}`,
    );
  }, [selection]);

  // A query-level run loads the page and its genre list in parallel; either
  // failure surfaces as the page error, and the retry re-runs both.
  const showsError = useSelector(selectShowsError);
  const genresError = useSelector(selectGenresError);
  const errorMessage = showsError ?? genresError;

  // The Task writes the request error into the Entity; the page only derives
  // its presentation status from it, the loading flags stay local.
  const {
    runRequest,
    retry: retrySelection,
    abortSearch,
    isLoading,
  } = useShowsRequest();

  // Provisional loading flag of the mount restoration: no request hook owns
  // that run, so the page seeds it from the boot selection and settles it
  // when the run settles — a superseded run never clears it.
  const [isRestoring, setIsRestoring] = useState(Boolean(search));

  useEffect(() => {
    let active = true;

    const initShows = async () => {
      await initialGetShows();

      if (active) setIsRestoring(false);
    };

    void initShows();

    return () => {
      active = false;
    };
  }, []);

  // A query edit invalidates the previous genre and page.
  const applySearch = useCallback(
    (value: string) => {
      runRequest(withSearch(value));
    },
    [runRequest],
  );

  // The search field is a controlled presentational component: the draft,
  // its debounce, the focus handling and the unmount abort all live at
  // Presenter level. The pending draft is `null` while the input shows the
  // applied store search; otherwise it owns the screen — a non-empty draft is
  // inevitably going to be requested (loading), an empty one is the idle
  // state. With no draft the applied search decides: no search is idle, a
  // search shows the outcome of its request — loading while either the
  // request hook's run or the mount restoration is still in flight.
  const { query, pendingDraft, inputRef, onQueryChange, clearQuery } =
    useSearchDraft({
      search,
      applySearch,
      abortSearch,
    });

  const getSearchStatus = (): SearchStatus => {
    if (pendingDraft === '' || (pendingDraft === null && !search)) {
      return STATUS.IDLE;
    }
    if (pendingDraft || isLoading || isRestoring) {
      return STATUS.LOADING;
    }
    if (errorMessage) {
      return STATUS.ERROR;
    }
    return STATUS.SUCCESS;
  };

  const status = getSearchStatus();

  const retry = useCallback(
    () => retrySelection(selection),
    [retrySelection, selection],
  );

  return {
    status,
    query,
    inputRef,
    onQueryChange,
    clearQuery,
    retry,
  };
};
