import type { EVENT_KIND } from './constants';

/** The Timeline accent kind of one event, derived from the catalog name. */
export type AnalyticsEventKind = (typeof EVENT_KIND)[keyof typeof EVENT_KIND];

/**
 * One prepared identity row of the viewer list: the label the backend served
 * (email or visitor id), the ready-to-render count and last-activity meta and
 * whether the row is the applied selection. The Presenter maps the Entity's
 * summaries into this shape; the View only renders it.
 */
export type AnalyticsIdentityRow = {
  id: string;
  label: string;
  metaLabel: string;
  isSelected: boolean;
};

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
