import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import {
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
} from '~/store/analytics';

import type { AnalyticsUserSummary } from '~/types/analytics';
import { pluralize } from '~/utils/pluralize';
import { isFailed } from '~/utils/request-state/isFailed';
import { formatTime } from '~/utils/time/formatTime';
import type { AnalyticsIdentityRow } from '../../types';
import { getHasUsers } from './utils/getHasUsers';
import { getIsEmptyUserList } from './utils/getIsEmptyUserList';

import { ANALYTICS_USER_KIND } from '~/constants';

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

  const [userRows, anonymousRows] = useMemo(() => {
    const toRow = (summary: AnalyticsUserSummary): AnalyticsIdentityRow => ({
      id: summary.id,
      label: summary.label,
      metaLabel: `${summary.eventCount} ${pluralize(summary.eventCount, 'event')} · last ${formatTime(summary.lastEventAt)}`,
      isSelected: summary.id === selectedUserId,
    });

    return [
      users
        .filter((summary) => summary.kind === ANALYTICS_USER_KIND.USER)
        .map(toRow),
      users
        .filter((summary) => summary.kind === ANALYTICS_USER_KIND.ANONYMOUS)
        .map(toRow),
    ];
  }, [users, selectedUserId]);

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
