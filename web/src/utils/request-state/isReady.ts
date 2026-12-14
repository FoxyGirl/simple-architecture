import type { RequestState } from './types';

/**
 * Whether a request finished without an error, so the data it produced may be
 * rendered — the named alternative to `!isLoading && !isError`:
 *
 * ```ts
 * const isUsersReady = isReady({ isLoading: isUsersLoading, isError: isUsersError });
 * ```
 */
export const isReady = ({ isLoading, isError }: RequestState): boolean =>
  !isLoading && !isError;
