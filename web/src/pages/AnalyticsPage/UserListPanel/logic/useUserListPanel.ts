import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import { ANALYTICS_USER_KIND } from '~/constants';
import {
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
} from '~/store/analytics';
import type { AnalyticsUserSummary } from '~/types/analytics';
import { pluralize } from '~/utils/pluralize';

import type { AnalyticsIdentityRow } from '../../types';
import { formatEventTime } from '../../utils/eventTime';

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
      metaLabel: `${summary.eventCount} ${pluralize(summary.eventCount, 'event')} · last ${formatEventTime(summary.lastEventAt)}`,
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

  return {
    isUsersLoading,
    isUsersError,
    usersErrorMessage,
    onSelectUser,
    isAnonymousOpen,
    onToggleAnonymous,
    isEmpty: !isUsersLoading && !isUsersError && users.length === 0,
    totalCount: users.length,
    userRows,
    anonymousRows,
  };
};
