import type {
  ANALYTICS_USER_KIND,
  FUNNEL_OUTCOME,
  FUNNEL_STAGE,
} from './constants';

/** Which identity an event is attributed to (PRD 015 Step 1). */
export type AnalyticsUserKind =
  (typeof ANALYTICS_USER_KIND)[keyof typeof ANALYTICS_USER_KIND];

/** One ticket purchase funnel stage, in funnel order (PRD 020). */
export type FunnelStage = (typeof FUNNEL_STAGE)[keyof typeof FUNNEL_STAGE];

/** How one purchase attempt ended, by precedence. */
export type FunnelOutcome =
  (typeof FUNNEL_OUTCOME)[keyof typeof FUNNEL_OUTCOME];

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

/** One funnel stage row: attempts and distinct identities that reached it. */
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

/**
 * The `GET /api/analytics/funnel` response contract (PRD 020): the ticket
 * purchase funnel the viewer page renders — stage counts, resolved
 * outcomes, where unfinished attempts stopped, purchase error reasons, the
 * guest sign-in detours and the generation time.
 */
export type TicketFunnel = {
  stages: FunnelStageCount[];
  outcomes: FunnelOutcomeCounts;
  stoppedAt: FunnelStopReason[];
  errorReasons: FunnelErrorReason[];
  signInDetours: number;
  generatedAt: number;
};
