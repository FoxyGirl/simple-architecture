import { useCallback, useRef, useState } from 'react';

import { isSameRequest, toRequest, type SearchState } from '~/utils';

import type { SearchRequest } from '../types';

import { applySearchState } from './tasks/applySearchState';
import { abortShowsFetch } from './tasks/fetchShowsPage';
import { abortGenresFetch, fetchGenres } from './tasks/fetchGenres';

/**
 * The Task-invocation coordination of the page presenter's query-level runs:
 * `runRequest` applies the next selection through the Task (dispatch + load)
 * and keeps the in-flight flag locally — the plain-function shape the
 * Favorites page uses. A query-level run also reloads the genre list, which
 * depends only on the search term: both resources load in parallel and the
 * loading flag waits for both, so the results frame never renders the chips
 * of a previous query. The mount restoration is not this hook's run — the
 * page presenter awaits the `initialGetShows` Task and keeps that flag; the
 * hook's flag only tracks the runs it executed, so it starts idle. Selection
 * loads inside the results frame run their own Task calls and never touch
 * the genres. An identical selection is deduped, `retry` re-issues the given
 * selection past the dedupe, and `abortSearch` discards the in-flight
 * fetches and forgets the run so its re-issue is never deduped.
 */
export const useShowsRequest = () => {
  const issuedRef = useRef<SearchRequest | null>(null);
  // The newest run owns the loading flag: a superseded run settles without
  // clearing the state a newer run already set.
  const runIdRef = useRef(0);
  const [isLoading, setIsLoading] = useState(false);

  const execute = useCallback(async (next: SearchState): Promise<void> => {
    const runId = ++runIdRef.current;
    console.log('>>>>>> useShowsRequest execute next ', next);
    const request = toRequest(next);

    // An empty search is the idle state: the selection is stored, the
    // in-flight fetches discarded and nothing loads.
    if (!request.query) {
      setIsLoading(false);
      await applySearchState(next);

      return;
    }

    setIsLoading(true);

    await Promise.all([applySearchState(next), fetchGenres(request.query)]);

    if (runId !== runIdRef.current) return;

    setIsLoading(false);
  }, []);

  // The interaction entry point: a selection identical to the last run is a
  // no-op, so handlers and the mount restoration can call it freely.
  const runRequest = useCallback(
    (next: SearchState) => {
      console.log('>>>>>> useShowsRequest runRequest next ', next);

      const request = toRequest(next);

      if (isSameRequest(issuedRef.current, request)) return;

      issuedRef.current = request;
      void execute(next);
    },
    [execute],
  );

  // Retry re-issues the stored selection past the dedupe: a failed run
  // repeats, including one the frame started.
  const retry = useCallback(
    (next: SearchState) => {
      console.log('>>>>>> useShowsRequest retry next ', next);

      issuedRef.current = toRequest(next);
      void execute(next);
    },
    [execute],
  );

  // Discarding a search aborts through the Task layer, never directly, and
  // forgets the run so the same selection fetches again when re-applied.
  const abortSearch = useCallback(() => {
    abortShowsFetch();
    abortGenresFetch();
    issuedRef.current = null;
    setIsLoading(false);
  }, []);

  return {
    runRequest,
    retry,
    abortSearch,
    isLoading,
  };
};
