import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { HOME_PATH, STATUS } from '~/constants';
import { useBuyTicket } from '~/modules/shows/hooks/useBuyTicket';
import {
  selectGenresError,
  selectShowsError,
  selectSearchState,
} from '~/store/shows';
import { toSearchParams } from '~/utils/search-state/toSearchParams';
import { withSearch } from '~/utils/search-state/withSearch';

import type { SearchStatus } from '../types';

import { initialGetShows } from './tasks/initialGetShows';
import { useSearchDraft } from './useSearchDraft';
import { useShowsRequest } from './useShowsRequest';

export const useHomePage = () => {
  const selection = useSelector(selectSearchState);
  const { search } = selection;
  const onBuyTicket = useBuyTicket();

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

  // The search field is controlled by this presenter: draft, debounce, focus
  // and unmount abort live here. A pending draft drives the status — empty is
  // idle, non-empty is about to be requested; with no draft the applied
  // search decides, staying loading while either run is in flight.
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
    onBuyTicket,
  };
};
