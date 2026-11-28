import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

const DEBOUNCE_MS = 800;

type SearchDraftParams = {
  search: string;
  applySearch: (query: string) => void;
  abortSearch: () => void;
};

/**
 * The search-field aspect of the page presenter: the field owns the text and
 * the applied store search follows it through the debounce, so every action
 * that changes the search routes through this hook and a draft never has to
 * re-sync against an external write. The pending draft is derived, not
 * reported: `null` while the input matches the applied search, otherwise the
 * trimmed text whose debounced apply is inevitable — the page derives its
 * presentation status from it in the same render. The hook also owns the
 * field's focus (an empty applied search keeps focus in the input) and
 * discards the in-flight fetch when the page unmounts; a draft change must not
 * abort — the applied search's run is still the truth a restoration returns
 * to, and a committed draft supersedes it through the Task.
 */
export const useSearchDraft = ({
  search,
  applySearch,
  abortSearch,
}: SearchDraftParams) => {
  const [value, setValue] = useState(search);

  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = value.trim();
  const pendingDraft = trimmed === search ? null : trimmed;

  // The request is inevitable once the draft differs from the applied search,
  // so only the debounced apply needs scheduling here. A draft that converges
  // back to the applied search drops the scheduled apply with this cleanup.
  useEffect(() => {
    if (pendingDraft === null) return;

    const timer = setTimeout(() => applySearch(pendingDraft), DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [pendingDraft, applySearch]);

  // An empty applied search (the results' empty-state action included) keeps
  // focus in the input, matching the field's own clear button.
  useEffect(() => {
    if (!search) inputRef.current?.focus();
  }, [search]);

  useEffect(() => () => abortSearch(), [abortSearch]);

  const onQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  const clearQuery = () => {
    abortSearch();
    setValue('');
    inputRef.current?.focus();
  };

  return {
    query: value,
    pendingDraft,
    inputRef,
    onQueryChange,
    clearQuery,
  };
};
