import type { FunnelStage, StoredAnalyticsEvent } from './types';

import { FUNNEL_STAGE } from './constants';

import {
  FLOW_START_EVENT,
  FUNNEL_STAGE_BY_EVENT,
  FUNNEL_STAGE_ORDER,
  PURCHASE_ERROR_EVENT,
} from './funnelStages';

/**
 * One purchase attempt: the flow start opens it, matching events advance
 * the reached stages, and the outcome precedence is applied when it closes.
 */
export type FunnelAttempt = {
  userId: string;
  showId: unknown;
  reached: boolean[];
  purchased: boolean;
  hasError: boolean;
  errorMessage: string | null;
  requiresSignIn: boolean;
};

const createAttempt = (
  userId: string,
  event: StoredAnalyticsEvent,
): FunnelAttempt => ({
  userId,
  showId: event.payload.showId,
  reached: FUNNEL_STAGE_ORDER.map(() => false),
  purchased: false,
  hasError: false,
  errorMessage: null,
  requiresSignIn: event.payload.requiresSignIn === true,
});

const advance = (attempt: FunnelAttempt, stage: FunnelStage): void => {
  attempt.reached[FUNNEL_STAGE_ORDER.indexOf(stage)] = true;

  if (stage === FUNNEL_STAGE.PURCHASED) attempt.purchased = true;
};

const readError = (
  attempt: FunnelAttempt,
  event: StoredAnalyticsEvent,
): void => {
  attempt.hasError = true;

  const message = event.payload.message;

  if (typeof message === 'string' && message !== '') {
    attempt.errorMessage = message;
  }
};

// A legacy payload without `showId` advances the open attempt; a present id
// only advances the attempt that carries the same show.
const matchesShow = (
  event: StoredAnalyticsEvent,
  attempt: FunnelAttempt,
): boolean =>
  event.payload.showId === undefined || event.payload.showId === attempt.showId;

const isReached = (event: StoredAnalyticsEvent, stage: FunnelStage): boolean =>
  stage !== FUNNEL_STAGE.SEAT_SELECT || event.payload.selected === true;

/** Segment one identity's history into purchase attempts, in time order. */
export const buildAttempts = (
  userId: string,
  events: StoredAnalyticsEvent[],
): FunnelAttempt[] => {
  const attempts: FunnelAttempt[] = [];
  let open: FunnelAttempt | null = null;

  for (const event of [...events].sort(
    (left, right) => left.timestamp - right.timestamp,
  )) {
    if (event.name === FLOW_START_EVENT) {
      open = createAttempt(userId, event);
      advance(open, FUNNEL_STAGE.FLOW_START);
      attempts.push(open);
      continue;
    }

    if (open === null || !matchesShow(event, open)) continue;

    if (event.name === PURCHASE_ERROR_EVENT) {
      readError(open, event);
      continue;
    }

    const stage = FUNNEL_STAGE_BY_EVENT[event.name];

    if (stage !== undefined && isReached(event, stage)) {
      advance(open, stage);
    }
  }

  return attempts;
};
