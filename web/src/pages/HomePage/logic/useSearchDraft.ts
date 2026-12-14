import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import {
  createDebouncer,
  trackSearchInput,
  trackSearchSubmit,
} from '~/libs/analytics';

const DEBOUNCE_MS = 800;

type SearchDraftParams = {
  search: string;
  applySearch: (query: string) => void;
  abortSearch: () => void;
};

/**
 * The search-field aspect of the page presenter: the field owns the text and
 * every search change routes through here — typing schedules its debounced
 * apply from the change handler, an explicit clear applies right away. The
 * derived pending draft (`null` while the input matches the applied search)
 * drives the page status; the hook owns the field's ref and refocuses it on
 * an explicit clear, then drops the pending apply and the in-flight fetch on
 * unmount.
 */
export const useSearchDraft = ({
  search,
  applySearch,
  abortSearch,
}: SearchDraftParams) => {
  const [value, setValue] = useState(search);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The analytics input debouncer (its own ~600 ms window): one
  // search_input event per typing pause, cancelled by an applied search.
  const inputTracking = useMemo(() => createDebouncer(trackSearchInput), []);

  const trimmed = value.trim();
  const pendingDraft = trimmed === search ? null : trimmed;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      inputTracking.cancel();
      abortSearch();
    };
  }, [abortSearch, inputTracking]);

  const onQueryChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value;
      const nextQuery = nextValue.trim();

      setValue(nextValue);

      if (nextQuery === '') {
        inputTracking.cancel();
      } else {
        inputTracking.schedule(nextQuery);
      }

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      if (nextQuery === search) {
        timerRef.current = null;
        return;
      }

      timerRef.current = setTimeout(() => {
        // The executed search supersedes the pending input event.
        inputTracking.cancel();

        if (nextQuery !== '') trackSearchSubmit(nextQuery);

        applySearch(nextQuery);
        timerRef.current = null;
      }, DEBOUNCE_MS);
    },
    [applySearch, inputTracking, search],
  );

  const clearQuery = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    inputTracking.cancel();
    abortSearch();
    applySearch('');
    setValue('');
    inputRef.current?.focus();
  }, [abortSearch, applySearch, inputTracking]);

  return {
    query: value,
    pendingDraft,
    inputRef,
    onQueryChange,
    clearQuery,
  };
};
