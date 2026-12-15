import { isReady } from '~/utils/request-state/isReady';

import type { UserListStateParams } from './types';

/**
 * Whether the identity list renders its empty state: the users fetch finished
 * without an error and no identity has recorded events yet. A still-loading or
 * failed request is never "empty" — those branches own their own panels.
 */
export const getIsEmptyUserList = ({
  isLoading,
  isError,
  usersCount,
}: UserListStateParams): boolean =>
  isReady({ isLoading, isError }) && usersCount === 0;
