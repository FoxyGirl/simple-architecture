/**
 * The loading/error pair a request-backed panel carries — the two flags the
 * request-state helpers interpret.
 */
export type RequestState = {
  isLoading: boolean;
  isError: boolean;
};
