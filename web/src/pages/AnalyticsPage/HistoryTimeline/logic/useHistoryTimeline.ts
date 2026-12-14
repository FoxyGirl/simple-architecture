import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import {
  selectAnalyticsEvents,
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
} from '~/store/analytics';

import { useEventKindFilter } from './useEventKindFilter';
import { useHistoryStates } from './useHistoryStates';
import { buildDayGroups } from './utils/buildDayGroups';
import { getHeadingMeta } from './utils/getHeadingMeta';

export type HistoryTimelineParams = {
  isHistoryLoading: boolean;
  isHistoryError: boolean;
  historyErrorMessage: string | null;
};

/**
 * The HistoryTimeline presenter: prepares the selected identity's heading and
 * the day-grouped Timeline entries from the Entity — newest-first order,
 * `HH:MM:SS` times and human-readable descriptions all derived here, so the
 * View only composes what it renders. The kind filter and the state
 * interpretation are delegated to their aspect hooks.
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
  const hasSelection = selected !== null;

  const {
    visibleEvents,
    kindChips,
    isAllEventsActive,
    onToggleKind,
    onSelectAllKinds,
  } = useEventKindFilter({ events });

  const dayGroups = useMemo(
    () => buildDayGroups([...visibleEvents].reverse()),
    [visibleEvents],
  );

  const {
    isHistoryLoading: isHistoryLoadingDeferred,
    isHistoryReady,
    isHistoryFailed,
    emptyMessage,
  } = useHistoryStates({
    isLoading: isHistoryLoading,
    isError: isHistoryError,
    hasSelection,
    eventsCount: events.length,
    visibleEventsCount: visibleEvents.length,
  });

  const headingMeta = getHeadingMeta({
    kind: selected?.kind ?? null,
    visibleEventsCount: visibleEvents.length,
  });

  return {
    isHistoryLoading: isHistoryLoadingDeferred,
    isHistoryReady,
    isHistoryFailed,
    historyErrorMessage,
    headingLabel: selected?.label ?? null,
    headingMeta,
    emptyMessage,
    isAllEventsActive,
    kindChips,
    onToggleKind,
    onSelectAllKinds,
    hasVisibleEvents: visibleEvents.length > 0,
    dayGroups,
  };
};
