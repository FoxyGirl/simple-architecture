import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FunnelStage } from '../types';

import { buildTicketFunnel } from '../funnel';
import { ADA, T0, VISITOR } from './fixtures';
import { fullPass, resetFunnelSequence, SHOW, start } from './funnelFixtures';

const STAGE_NAMES: FunnelStage[] = [
  'flow_start',
  'hall_select',
  'showtime_select',
  'seat_select',
  'summary_open',
  'purchased',
];

describe('buildTicketFunnel', () => {
  beforeEach(() => {
    resetFunnelSequence();
    vi.useFakeTimers();
    vi.setSystemTime(T0);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts every stage of a full pass', () => {
    const funnel = buildTicketFunnel({ [ADA]: fullPass() });

    expect(funnel.stages.map((row) => row.stage)).toEqual(STAGE_NAMES);
    expect(funnel.stages).toEqual(
      STAGE_NAMES.map((stage) => ({ stage, attempts: 1, identities: 1 })),
    );
    expect(funnel.outcomes).toEqual({
      purchased: 1,
      error: 0,
      abandoned: 0,
    });
    expect(funnel.stoppedAt).toEqual([]);
    expect(funnel.errorReasons).toEqual([]);
    expect(funnel.signInDetours).toBe(0);
    expect(funnel.generatedAt).toBe(T0);
  });

  it('reports the stage every unfinished attempt stopped at', () => {
    const events = [1, 2, 3, 4, 5].flatMap((count) =>
      fullPass().slice(0, count),
    );

    const funnel = buildTicketFunnel({ [ADA]: events });

    expect(funnel.outcomes).toEqual({
      purchased: 0,
      error: 0,
      abandoned: 5,
    });
    expect(funnel.stoppedAt).toEqual(
      STAGE_NAMES.slice(0, 5).map((stage) => ({ stage, attempts: 1 })),
    );
    expect(funnel.stages.map((row) => row.attempts)).toEqual([
      5, 4, 3, 2, 1, 0,
    ]);
  });

  it('answers zeros for empty storage and counts guest detours', () => {
    const empty = buildTicketFunnel({});

    expect(empty.stages.map((row) => row.stage)).toEqual(STAGE_NAMES);
    expect(
      empty.stages.every((row) => row.attempts === 0 && row.identities === 0),
    ).toBe(true);
    expect(empty.outcomes).toEqual({
      purchased: 0,
      error: 0,
      abandoned: 0,
    });
    expect(empty.stoppedAt).toEqual([]);
    expect(empty.errorReasons).toEqual([]);
    expect(empty.signInDetours).toBe(0);

    const guest = buildTicketFunnel({
      [VISITOR]: [start(SHOW, true, VISITOR)],
    });

    expect(guest.signInDetours).toBe(1);
    expect(guest.stages[0]).toEqual({
      stage: 'flow_start',
      attempts: 1,
      identities: 1,
    });
  });
});
