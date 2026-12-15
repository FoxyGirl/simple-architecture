import type { AnalyticsEvent } from '~/types/analytics';
import { formatDayLabel } from '~/utils/time/formatDayLabel';
import { formatTime } from '~/utils/time/formatTime';

import type { AnalyticsDayGroup } from '../../types';
import { describeEvent } from './describeEvent';
import { eventKind } from './eventKind';

/**
 * Groups a history into the Timeline's day groups: consecutive events of one
 * calendar day share a separator, every entry carries its `HH:MM:SS` time, its
 * human-readable description and its accent kind. The presenter feeds the
 * Entity's ascending history reversed, so the newest day group renders first
 * and the entries inside every day stay in descending time order.
 */
export const buildDayGroups = (
  events: AnalyticsEvent[],
): AnalyticsDayGroup[] => {
  const groups: AnalyticsDayGroup[] = [];

  for (const event of events) {
    const label = formatDayLabel(event.timestamp);
    let group = groups[groups.length - 1];

    if (group === undefined || group.label !== label) {
      group = { label, entries: [] };
      groups.push(group);
    }

    group.entries.push({
      id: event.id,
      timeLabel: formatTime(event.timestamp),
      description: describeEvent(event.name, event.payload),
      kind: eventKind(event.name),
    });
  }

  return groups;
};
