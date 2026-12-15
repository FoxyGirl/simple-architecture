import type { AnalyticsEventKind } from './constants';

/** One prepared Timeline entry: time, description and accent kind. */
export type AnalyticsTimelineEntry = {
  id: string;
  timeLabel: string;
  description: string;
  kind: AnalyticsEventKind;
};

/**
 * One day group of the Timeline, entries in descending time order; the
 * newest day group renders first.
 */
export type AnalyticsDayGroup = {
  label: string;
  entries: AnalyticsTimelineEntry[];
};
