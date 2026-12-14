/**
 * Whether a caught error is the `AbortError` an aborted fetch throws — the
 * check the Tasks use to tell a superseded run from a real failure.
 */
export const isAbortError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'name' in error &&
  error.name === 'AbortError';
