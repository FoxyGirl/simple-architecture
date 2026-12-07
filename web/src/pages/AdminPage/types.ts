/**
 * One prepared feature-flag row: the backend key rendered as the row name and
 * its boolean value driving the toggle. The Presenter maps the Entity's flag
 * object into this shape; the View only renders it.
 */
export type FeatureFlagRow = {
  name: string;
  value: boolean;
};
