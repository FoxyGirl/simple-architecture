import { useCallback, useRef, useState } from 'react';

import { isSameRequest } from '~/utils/search-state/isSameRequest';
import { toRequest } from '~/utils/search-state/toRequest';
import type { SearchState } from '~/utils/search-state/types';

import type { SearchRequest } from '../types';

import { applySearchState } from './tasks/applySearchState';
import { abortShowsFetch } from './tasks/fetchShowsPage';
import { abortGenresFetch } from './tasks/fetchGenres';

export const useShowsRequest = () => {
  const requestRef = useRef<SearchRequest | null>(null);
  const runIdRef = useRef(0);
  const [isLoading, setIsLoading] = useState(false);

  const execute = useCallback(async (next: SearchState) => {
    const runId = ++runIdRef.current;

    if (!next.search) {
      setIsLoading(false);
      await applySearchState(next);
      return;
    }

    setIsLoading(true);

    try {
      await applySearchState(next);
    } finally {
      if (runId === runIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const runRequest = useCallback(
    (next: SearchState) => {
      const request = toRequest(next);

      if (isSameRequest(requestRef.current, request)) return;

      requestRef.current = request;
      void execute(next);
    },
    [execute],
  );

  const retry = useCallback(
    (next: SearchState) => {
      requestRef.current = toRequest(next);
      void execute(next);
    },
    [execute],
  );

  const abortSearch = useCallback(() => {
    runIdRef.current++;

    abortShowsFetch();
    abortGenresFetch();

    requestRef.current = null;
    setIsLoading(false);
  }, []);

  return { runRequest, retry, abortSearch, isLoading };
};
