import type {
  FunnelErrorReason,
  FunnelOutcome,
  FunnelOutcomeCounts,
  FunnelStage,
  FunnelStageCount,
  FunnelStopReason,
  StoredAnalyticsEvent,
  TicketFunnel,
} from './types';

import { FUNNEL_OUTCOME, FUNNEL_STAGE } from './constants';

import type { FunnelAttempt } from './funnelAttempts';
import { buildAttempts } from './funnelAttempts';
import { FUNNEL_STAGE_ORDER } from './funnelStages';

// The ticket purchase funnel aggregate (PRD 020): the attempts segmented by
// `funnelAttempts`, rolled up into per-stage attempt/identity counters, the
// outcomes (purchased > error > abandoned), the stop stages of unfinished
// attempts, the purchase error messages and the guest sign-in detours.

const resolveOutcome = (attempt: FunnelAttempt): FunnelOutcome => {
  if (attempt.purchased) return FUNNEL_OUTCOME.PURCHASED;
  if (attempt.hasError) return FUNNEL_OUTCOME.ERROR;

  return FUNNEL_OUTCOME.ABANDONED;
};

const lastReachedStage = (attempt: FunnelAttempt): FunnelStage =>
  FUNNEL_STAGE_ORDER.findLast(
    (_stage, index) => attempt.reached[index] === true,
  ) ?? FUNNEL_STAGE.FLOW_START;

const buildStages = (attempts: FunnelAttempt[]): FunnelStageCount[] =>
  FUNNEL_STAGE_ORDER.map((stage, index) => {
    const reached = attempts.filter(
      (attempt) => attempt.reached[index] === true,
    );

    return {
      stage,
      attempts: reached.length,
      identities: new Set(reached.map((attempt) => attempt.userId)).size,
    };
  });

const buildStoppedAt = (attempts: FunnelAttempt[]): FunnelStopReason[] => {
  const stopped = new Map<FunnelStage, number>();

  for (const attempt of attempts) {
    if (resolveOutcome(attempt) === FUNNEL_OUTCOME.PURCHASED) continue;

    const stage = lastReachedStage(attempt);
    stopped.set(stage, (stopped.get(stage) ?? 0) + 1);
  }

  return FUNNEL_STAGE_ORDER.flatMap((stage) => {
    const count = stopped.get(stage);

    return count === undefined ? [] : [{ stage, attempts: count }];
  });
};

const buildErrorReasons = (attempts: FunnelAttempt[]): FunnelErrorReason[] => {
  const reasons = new Map<string, number>();

  for (const attempt of attempts) {
    if (
      resolveOutcome(attempt) !== FUNNEL_OUTCOME.ERROR ||
      attempt.errorMessage === null
    ) {
      continue;
    }

    reasons.set(
      attempt.errorMessage,
      (reasons.get(attempt.errorMessage) ?? 0) + 1,
    );
  }

  return [...reasons.entries()]
    .map(([message, count]) => ({ message, count }))
    .sort(
      (left, right) =>
        right.count - left.count || left.message.localeCompare(right.message),
    );
};

const buildFunnel = (attempts: FunnelAttempt[]): TicketFunnel => {
  const outcomes: FunnelOutcomeCounts = {
    purchased: 0,
    error: 0,
    abandoned: 0,
  };

  for (const attempt of attempts) {
    outcomes[resolveOutcome(attempt)] += 1;
  }

  return {
    stages: buildStages(attempts),
    outcomes,
    stoppedAt: buildStoppedAt(attempts),
    errorReasons: buildErrorReasons(attempts),
    signInDetours: attempts.filter((attempt) => attempt.requiresSignIn).length,
    generatedAt: Date.now(),
  };
};

/** Aggregate the stored events into the ticket purchase funnel (PRD 020). */
export const buildTicketFunnel = (
  eventsByUserId: Record<string, StoredAnalyticsEvent[]>,
): TicketFunnel =>
  buildFunnel(
    Object.entries(eventsByUserId).flatMap(([userId, events]) =>
      buildAttempts(userId, events),
    ),
  );
