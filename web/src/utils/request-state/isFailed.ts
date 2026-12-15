import type { RequestState } from './types';

/**
 * Whether a request finished with an error — `true` only after loading is
 * over, so an error panel never flashes while the request is still in
 * flight. The named alternative to `!isLoading && isError`.
 */
export const isFailed = ({ isLoading, isError }: RequestState): boolean =>
  !isLoading && isError;
