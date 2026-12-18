import type { AnalyticsEvent } from '~/types/analytics';

import type { AnalyticsEventKind } from '../../constants';

import { eventKind } from './eventKind';

/**
 * Filters the Entity's history to the selected accent kinds: an empty
 * selection is the unfiltered state, so every event stays visible — including
 * foreign names whose kind has no chip. The input order is preserved.
 */
export const filterEventsByKinds = (
  events: AnalyticsEvent[],
  kinds: readonly AnalyticsEventKind[],
): AnalyticsEvent[] =>
  kinds.length === 0
    ? events
    : events.filter((event) => kinds.includes(eventKind(event.name)));
