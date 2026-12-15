import { useMemo, useState } from 'react';

import type { AnalyticsEvent } from '~/types/analytics';

import { LEGEND_KINDS, type AnalyticsEventKind } from '../constants';
import { filterEventsByKinds } from './utils/filterEventsByKinds';

type EventKindFilterParams = {
  events: AnalyticsEvent[];
};

/**
 * The event-kind filter aspect of the HistoryTimeline presenter: owns the
 * active kind set and its toggles, and narrows the Entity's history down to
 * the events visible through the filter. The legend chips arrive prepared —
 * kind plus active flag — so the View only renders them.
 */
export const useEventKindFilter = ({ events }: EventKindFilterParams) => {
  const [selectedKinds, setSelectedKinds] = useState<
    readonly AnalyticsEventKind[]
  >([]);

  const visibleEvents = useMemo(
    () => filterEventsByKinds(events, selectedKinds),
    [events, selectedKinds],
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

  return {
    visibleEvents,
    kindChips,
    isAllEventsActive: selectedKinds.length === 0,
    onToggleKind,
    onSelectAllKinds,
  };
};
