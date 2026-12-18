import { describe, expect, it } from 'vitest';

import type { FunnelStageCount } from '~/types/analytics';

import { FUNNEL_STAGE } from '~/constants';

import { buildFunnelRows } from '../buildFunnelRows';

const stage = (
  name: FunnelStageCount['stage'],
  attempts: number,
  identities: number,
): FunnelStageCount => ({ stage: name, attempts, identities });

const FULL = [
  stage(FUNNEL_STAGE.FLOW_START, 12, 9),
  stage(FUNNEL_STAGE.HALL_SELECT, 9, 8),
  stage(FUNNEL_STAGE.SHOWTIME_SELECT, 6, 6),
  stage(FUNNEL_STAGE.SEAT_SELECT, 4, 4),
  stage(FUNNEL_STAGE.SUMMARY_OPEN, 3, 3),
  stage(FUNNEL_STAGE.PURCHASED, 2, 2),
];

describe('buildFunnelRows', () => {
  it('converts attempts against the started attempts and drops off the previous stage', () => {
    const rows = buildFunnelRows({ stages: FULL });

    expect(rows.map((row) => row.label)).toEqual([
      'Flow started',
      'Hall selected',
      'Showtime selected',
      'Seat selected',
      'Summary opened',
      'Purchased',
    ]);
    expect(rows[0]).toMatchObject({
      attempts: 12,
      identities: 9,
      attemptsLabel: '12 attempts',
      identitiesLabel: '9 identities',
      conversionLabel: '100% of started',
      dropOffLabel: null,
      barWidth: 100,
    });
    expect(rows[1]).toMatchObject({
      conversionLabel: '75% of started',
      dropOffLabel: '3 (25%)',
      barWidth: 75,
    });
    expect(rows[5]).toMatchObject({
      attempts: 2,
      conversionLabel: '17% of started',
      dropOffLabel: '1 (33%)',
      barWidth: 17,
    });
  });

  it('keeps the canonical order and fills missing stages with zeros', () => {
    const rows = buildFunnelRows({
      stages: [
        stage(FUNNEL_STAGE.PURCHASED, 2, 1),
        stage(FUNNEL_STAGE.FLOW_START, 4, 2),
      ],
    });

    expect(rows.map((row) => row.stage)).toEqual([
      FUNNEL_STAGE.FLOW_START,
      FUNNEL_STAGE.HALL_SELECT,
      FUNNEL_STAGE.SHOWTIME_SELECT,
      FUNNEL_STAGE.SEAT_SELECT,
      FUNNEL_STAGE.SUMMARY_OPEN,
      FUNNEL_STAGE.PURCHASED,
    ]);
    expect(rows[1]).toMatchObject({
      attempts: 0,
      identities: 0,
      conversionLabel: '0% of started',
      dropOffLabel: '4 (100%)',
      barWidth: 0,
    });
  });

  it('answers zero rows for an empty aggregate', () => {
    const rows = buildFunnelRows({ stages: [] });

    expect(rows).toHaveLength(6);
    expect(
      rows.every(
        (row) =>
          row.attempts === 0 &&
          row.identities === 0 &&
          row.conversionLabel === '0% of started' &&
          row.barWidth === 0,
      ),
    ).toBe(true);
    expect(rows[0]?.dropOffLabel).toBeNull();
  });
});
