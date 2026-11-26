import { useCallback, useRef, useState } from 'react';

import { isSameRequest, toRequest, type SearchState } from '~/utils';

import { STATUS, type SearchStatus } from '../constants';
import type { SearchRequest } from '../types';

import { applySearchState } from './tasks/applySearchState';
import { abortShowsFetch } from './tasks/fetchShowsPage';

export type RunShowsRequestOptions = {
  onGenreUnavailable?: () => void;
};

/**
 * The Task-invocation coordination owned by the page presenter: `runRequest`
 * applies the next selection through the Task (dispatch + load) and owns the
 * request status, error message and last successful query the page derives its
 * presentation from. An identical selection is deduped, `retry` re-issues the
 * last run past the dedupe, and `abortSearch` discards the in-flight fetch and
 * forgets the run so its re-issue is never deduped.
 */
export const useShowsRequest = (initialStatus: SearchStatus) => {
  const issuedRef = useRef<SearchRequest | null>(null);
  const lastStateRef = useRef<SearchState | null>(null);
  // The query whose payload the Entity currently holds; the page compares a
  // pending query against it to decide how much of the screen to skeleton.
  const [lastSuccessQuery, setLastSuccessQuery] = useState<string | null>(null);
  const [status, setStatus] = useState<SearchStatus>(initialStatus);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const execute = useCallback(
    async (
      next: SearchState,
      options?: RunShowsRequestOptions,
    ): Promise<void> => {
      lastStateRef.current = next;
      setErrorMessage(null);

      const request = toRequest(next.search, next);

      if (!request.query) {
        setStatus(STATUS.IDLE);
        await applySearchState(next);

        return;
      }

      setStatus(STATUS.LOADING);

      const result = await applySearchState(next);

      // A superseded run leaves the status to the newer one in flight.
      if (result.status === 'aborted' || result.status === 'idle') return;

      if (result.status === 'error') {
        setStatus(STATUS.ERROR);
        setErrorMessage(result.message);

        return;
      }

      setLastSuccessQuery(request.query);
      setStatus(STATUS.SUCCESS);

      if (request.genre && !result.page.genres.includes(request.genre)) {
        options?.onGenreUnavailable?.();
      }
    },
    [],
  );

  // The interaction entry point: a selection identical to the last run is a
  // no-op, so handlers and the URL synchronization can call it freely.
  const runRequest = useCallback(
    (next: SearchState, options?: RunShowsRequestOptions) => {
      const request = toRequest(next.search, next);

      if (isSameRequest(issuedRef.current, request)) return;

      issuedRef.current = request;
      void execute(next, options);
    },
    [execute],
  );

  // Retry re-issues the last run past the dedupe: a failed run repeats.
  const retry = useCallback(() => {
    const next = lastStateRef.current;

    if (next) void execute(next);
  }, [execute]);

  // Discarding a search aborts through the Task layer, never directly, and
  // forgets the run so the same selection fetches again when re-applied.
  const abortSearch = useCallback(() => {
    abortShowsFetch();
    issuedRef.current = null;
    lastStateRef.current = null;
  }, []);

  return {
    runRequest,
    retry,
    abortSearch,
    lastSuccessQuery,
    status,
    errorMessage,
  };
};
