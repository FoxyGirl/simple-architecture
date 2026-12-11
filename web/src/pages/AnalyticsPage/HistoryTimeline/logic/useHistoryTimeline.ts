import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { ANALYTICS_USER_KIND } from '~/constants';
import {
  selectAnalyticsEvents,
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
} from '~/store/analytics';
import { pluralize } from '~/utils/pluralize';

import { buildDayGroups } from '../../utils';

export type HistoryTimelineParams = {
  isHistoryLoading: boolean;
  isHistoryError: boolean;
  historyErrorMessage: string | null;
};

/**
 * The HistoryTimeline presenter: prepares the selected identity's heading and
 * the day-grouped Timeline entries from the Entity — newest-first order,
 * `HH:MM:SS` times and human-readable descriptions all derived here, so the
 * View only composes what it renders.
 */
export const useHistoryTimeline = ({
  isHistoryLoading,
  isHistoryError,
  historyErrorMessage,
}: HistoryTimelineParams) => {
  const events = useSelector(selectAnalyticsEvents);
  const users = useSelector(selectAnalyticsUsers);
  const selectedUserId = useSelector(selectAnalyticsSelectedUserId);

  const selected = users.find((user) => user.id === selectedUserId) ?? null;
  const dayGroups = useMemo(
    () => buildDayGroups([...events].reverse()),
    [events],
  );

  return {
    isHistoryLoading,
    isHistoryError,
    historyErrorMessage,
    hasSelection: selected !== null,
    headingLabel: selected?.label ?? null,
    headingMeta:
      selected === null
        ? null
        : `${selected.eventCount} ${pluralize(selected.eventCount, 'event')} · ${selected.kind === ANALYTICS_USER_KIND.USER ? 'signed-in user' : 'anonymous visitor'}`,
    isEmpty:
      !isHistoryLoading &&
      !isHistoryError &&
      selected !== null &&
      events.length === 0,
    dayGroups,
  };
};
