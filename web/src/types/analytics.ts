/** App-wide shapes: the TVmaze model, backend envelopes and request-layer
 * primitives. Owner-specific types stay in that owner's `types.ts`. */

import type {
  AnalyticsUserKind,
  FunnelOutcome,
  FunnelStage,
} from '../constants';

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

/** One `GET /api/analytics/funnel` stage row: attempts and identities. */
export type FunnelStageCount = {
  stage: FunnelStage;
  attempts: number;
  identities: number;
};

/** Attempts per resolved outcome; every attempt counts exactly once. */
export type FunnelOutcomeCounts = Record<FunnelOutcome, number>;

/** How many unfinished attempts stopped at one stage. */
export type FunnelStopReason = {
  stage: FunnelStage;
  attempts: number;
};

/** One purchase failure message and how many attempts ended with it. */
export type FunnelErrorReason = {
  message: string;
  count: number;
};

/** The `GET /api/analytics/funnel` aggregate the viewer page renders. */
export type TicketFunnel = {
  stages: FunnelStageCount[];
  outcomes: FunnelOutcomeCounts;
  stoppedAt: FunnelStopReason[];
  errorReasons: FunnelErrorReason[];
  signInDetours: number;
  generatedAt: number;
};
