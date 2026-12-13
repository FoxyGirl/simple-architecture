import type { ANALYTICS_USER_KIND } from './constants';

/** Which identity an event is attributed to (PRD 015 Step 1). */
export type AnalyticsUserKind =
  (typeof ANALYTICS_USER_KIND)[keyof typeof ANALYTICS_USER_KIND];

/**
 * One entry of an ingested batch as the tracking lib sends it: the catalog
 * event name, an optional plain-object payload and the optional client
 * visitor id stamped at track time.
 */
export type AnalyticsEventEntry = {
  name: string;
  payload?: Record<string, unknown>;
  anonymousId?: string;
};

/** The stored event: an entry plus server-side id, attribution and time. */
export type StoredAnalyticsEvent = {
  id: string;
  userId: string;
  userKind: AnalyticsUserKind;
  name: string;
  payload: Record<string, unknown>;
  timestamp: number;
};

/**
 * One row of the `GET /api/analytics/users` list: the identity (`label`
 * mirrors `id` — the email or the visitor id — for the viewer to render),
 * how many events it collected and when the last one arrived.
 */
export type AnalyticsUserSummary = {
  id: string;
  kind: AnalyticsUserKind;
  label: string;
  eventCount: number;
  lastEventAt: number;
};
