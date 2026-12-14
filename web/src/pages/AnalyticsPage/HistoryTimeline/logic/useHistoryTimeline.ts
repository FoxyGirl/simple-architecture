import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import { ANALYTICS_USER_KIND } from '~/constants';
import {
  selectAnalyticsEvents,
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
} from '~/store/analytics';
import { firstMatching } from '~/utils/firstMatching';
import { pluralize } from '~/utils/pluralize';

import { LEGEND_KINDS, type AnalyticsEventKind } from '../constants';
import { buildDayGroups } from './utils/buildDayGroups';
import { filterEventsByKinds } from './utils/filterEventsByKinds';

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

  const isEmpty =
    !isHistoryLoading &&
    !isHistoryError &&
    selected !== null &&
    events.length === 0;
  const isEmptyFiltered =
    !isHistoryLoading &&
    !isHistoryError &&
    selected !== null &&
    events.length > 0 &&
    visibleEvents.length === 0;
  const emptyMessage = firstMatching([
    [
      !isHistoryLoading && !isHistoryError && selected === null,
      () => 'Select an identity to see its history.',
    ],
    [isEmpty, () => 'No events recorded for this identity yet.'],
    [isEmptyFiltered, () => 'No events match the filters.'],
  ]);

  return {
    isHistoryLoading,
    isHistoryError,
    historyErrorMessage,
    headingLabel: selected?.label ?? null,
    headingMeta:
      selected === null
        ? null
        : `${visibleEvents.length} ${pluralize(visibleEvents.length, 'event')} · ${selected.kind === ANALYTICS_USER_KIND.USER ? 'signed-in user' : 'anonymous visitor'}`,
    emptyMessage,
    isAllEventsActive: selectedKinds.length === 0,
    kindChips,
    onToggleKind,
    onSelectAllKinds,
    hasVisibleEvents: visibleEvents.length > 0,
    dayGroups,
  };
};
