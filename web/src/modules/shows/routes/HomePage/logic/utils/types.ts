/**
 * The page inputs the presentation status derives from: the draft hook's
 * pending value, the applied search, the two in-flight flags and the stored
 * request error.
 */
export type SearchStatusParams = {
  pendingDraft: string | null;
  search: string;
  isLoading: boolean;
  isRestoring: boolean;
  errorMessage: string | null;
};
