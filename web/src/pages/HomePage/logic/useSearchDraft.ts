import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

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

  const trimmed = value.trim();
  const pendingDraft = trimmed === search ? null : trimmed;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      abortSearch();
    };
  }, [abortSearch]);

  const onQueryChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value;
      const nextQuery = nextValue.trim();

      setValue(nextValue);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      if (nextQuery === search) {
        timerRef.current = null;
        return;
      }

      timerRef.current = setTimeout(() => {
        applySearch(nextQuery);
        timerRef.current = null;
      }, DEBOUNCE_MS);
    },
    [applySearch, search],
  );

  const clearQuery = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    abortSearch();
    applySearch('');
    setValue('');
    inputRef.current?.focus();
  }, [abortSearch, applySearch]);

  return {
    query: value,
    pendingDraft,
    inputRef,
    onQueryChange,
    clearQuery,
  };
};
