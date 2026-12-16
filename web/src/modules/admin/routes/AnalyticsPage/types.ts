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
