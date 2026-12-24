import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import {
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
} from '~/store/analytics';

import { isFailed } from '~/utils/request-state/isFailed';
import { buildIdentityRows } from './utils/buildIdentityRows';
import { getHasUsers } from './utils/getHasUsers';
import { getIsEmptyUserList } from './utils/getIsEmptyUserList';

export type UserListPanelParams = {
  isUsersLoading: boolean;
  isUsersError: boolean;
  usersErrorMessage: string | null;
  onSelectUser: (userId: string) => void;
};

/**
 * The UserListPanel presenter: maps the Entity's identity summaries into the
 * rows the View renders — signed-in users first, then the anonymous visitors
 * — with the count and last-activity meta prepared, the applied selection
 * marked and the Anonymous group's collapse state owned here.
 */
export const useUserListPanel = ({
  isUsersLoading,
  isUsersError,
  usersErrorMessage,
  onSelectUser,
}: UserListPanelParams) => {
  const users = useSelector(selectAnalyticsUsers);
  const selectedUserId = useSelector(selectAnalyticsSelectedUserId);
  const [isAnonymousOpen, setIsAnonymousOpen] = useState(true);

  const { userRows, anonymousRows } = useMemo(
    () => buildIdentityRows({ users, selectedUserId }),
    [users, selectedUserId],
  );

  const onToggleAnonymous = useCallback(
    () => setIsAnonymousOpen((open) => !open),
    [],
  );

  const isUsersFailed = isFailed({
    isLoading: isUsersLoading,
    isError: isUsersError,
  });

  const isEmpty = getIsEmptyUserList({
    isLoading: isUsersLoading,
    isError: isUsersError,
    usersCount: users.length,
  });

  const hasUsers = getHasUsers({
    isLoading: isUsersLoading,
    isError: isUsersError,
    usersCount: users.length,
  });

  return {
    isUsersLoading,
    isUsersFailed,
    usersErrorMessage,
    onSelectUser,
    isAnonymousOpen,
    onToggleAnonymous,
    isEmpty,
    hasUsers,
    totalCount: users.length,
    userRows,
    anonymousRows,
  };
};
