import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import {
  selectAnalyticsEvents,
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
} from '~/store/analytics';
import { firstMatching } from '~/utils/firstMatching';
import { isFailed } from '~/utils/request-state/isFailed';
import { isReady } from '~/utils/request-state/isReady';

import { LEGEND_KINDS, type AnalyticsEventKind } from '../constants';
import { buildDayGroups } from './utils/buildDayGroups';
import { filterEventsByKinds } from './utils/filterEventsByKinds';
import { getHeadingMeta } from './utils/getHeadingMeta';
import { getIsAwaitingSelection } from './utils/getIsAwaitingSelection';
import { getIsEmptyFilteredHistory } from './utils/getIsEmptyFilteredHistory';
import { getIsEmptyHistory } from './utils/getIsEmptyHistory';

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
  const [selectedKinds, setSelectedKinds] = useState<
    readonly AnalyticsEventKind[]
  >([]);
  const visibleEvents = useMemo(
    () => filterEventsByKinds(events, selectedKinds),
    [events, selectedKinds],
  );
  const dayGroups = useMemo(
    () => buildDayGroups([...visibleEvents].reverse()),
    [visibleEvents],
  );
  const kindChips = LEGEND_KINDS.map((kind) => ({
    kind,
    isActive: selectedKinds.includes(kind),
  }));

  const onToggleKind = (kind: AnalyticsEventKind) => {
    setSelectedKinds((current) =>
      current.includes(kind)
        ? current.filter((active) => active !== kind)
        : [...current, kind],
    );
  };

  const onSelectAllKinds = () => setSelectedKinds([]);

  const isHistoryReady = isReady({
    isLoading: isHistoryLoading,
    isError: isHistoryError,
  });
  const isHistoryFailed = isFailed({
    isLoading: isHistoryLoading,
    isError: isHistoryError,
  });
  const hasSelection = selected !== null;

  const historyState = {
    isLoading: isHistoryLoading,
    isError: isHistoryError,
    hasSelection,
    eventsCount: events.length,
    visibleEventsCount: visibleEvents.length,
  };
  const isAwaitingSelection = getIsAwaitingSelection(historyState);
  const isEmpty = getIsEmptyHistory(historyState);
  const isEmptyFiltered = getIsEmptyFilteredHistory(historyState);

  const emptyMessage = firstMatching([
    [isAwaitingSelection, () => 'Select an identity to see its history.'],
    [isEmpty, () => 'No events recorded for this identity yet.'],
    [isEmptyFiltered, () => 'No events match the filters.'],
  ]);

  const headingMeta = getHeadingMeta({
    kind: selected?.kind ?? null,
    visibleEventsCount: visibleEvents.length,
  });

  return {
    isHistoryLoading,
    isHistoryReady,
    isHistoryFailed,
    historyErrorMessage,
    headingLabel: selected?.label ?? null,
    headingMeta,
    emptyMessage,
    isAllEventsActive: selectedKinds.length === 0,
    kindChips,
    onToggleKind,
    onSelectAllKinds,
    hasVisibleEvents: visibleEvents.length > 0,
    dayGroups,
  };
};
