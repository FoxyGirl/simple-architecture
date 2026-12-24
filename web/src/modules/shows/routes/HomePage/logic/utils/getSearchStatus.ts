import type { SearchStatus } from '../../types';
import type { SearchStatusParams } from './types';

import { STATUS } from '~/constants';

/**
 * The page presentation status: an empty pending draft — or no draft and no
 * applied search — is idle; a non-empty draft or either in-flight run
 * (request or mount restoration) is loading; a stored request error
 * surfaces next; anything else is a settled success.
 */
export const getSearchStatus = ({
  pendingDraft,
  search,
  isLoading,
  isRestoring,
  errorMessage,
}: SearchStatusParams): SearchStatus => {
  const isDraftIdle =
    pendingDraft === '' || (pendingDraft === null && search === '');

  if (isDraftIdle) {
    return STATUS.IDLE;
  }

  const isRunInFlight = pendingDraft !== null || isLoading || isRestoring;

  if (isRunInFlight) {
    return STATUS.LOADING;
  }

  return errorMessage ? STATUS.ERROR : STATUS.SUCCESS;
};
