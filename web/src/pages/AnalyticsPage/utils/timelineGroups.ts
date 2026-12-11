import type { AnalyticsEvent } from '~/types/analytics';

import type { AnalyticsDayGroup } from '../types';
import { describeEvent } from './describeEvent';
import { eventKind } from './eventKind';
import { formatDayLabel, formatEventTime } from './eventTime';

/**
 * Groups an ascending history into the Timeline's day groups: consecutive
 * events of one calendar day share a separator, every entry carries its
 * `HH:MM:SS` time, its human-readable description and its accent kind. The
 * backend serves the history ascending, so the groups stay chronological.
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
      timeLabel: formatEventTime(event.timestamp),
      description: describeEvent(event.name, event.payload),
      kind: eventKind(event.name),
    });
  }

  return groups;
};
