import { isReady } from '~/utils/request-state/isReady';

import type { UserListStateParams } from './types';

/**
 * Whether the identity list renders its rows: the users fetch finished without
 * an error and at least one identity has recorded events. The counterpart of
 * `getIsEmptyUserList` — a loading or failed request has no rows to render,
 * those branches own their own panels.
 */
export const getHasUsers = ({
  isLoading,
  isError,
  usersCount,
}: UserListStateParams): boolean =>
  isReady({ isLoading, isError }) && usersCount > 0;
