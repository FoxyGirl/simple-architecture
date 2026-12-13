/** App-wide shapes: the TVmaze model, backend envelopes and request-layer
 * primitives. Owner-specific types stay in that owner's `types.ts`. */

import type { AnalyticsUserKind } from '../constants';

/** The `GET /api/analytics/users` row: one identity, its count and time. */
export type AnalyticsUserSummary = {
  id: string;
  kind: AnalyticsUserKind;
  label: string;
  eventCount: number;
  lastEventAt: number;
};

/** The `GET /api/analytics/users/:id/events` row: one stored history event. */
export type AnalyticsEvent = {
  id: string;
  userId: string;
  userKind: AnalyticsUserKind;
  name: string;
  payload: Record<string, unknown>;
  timestamp: number;
};
