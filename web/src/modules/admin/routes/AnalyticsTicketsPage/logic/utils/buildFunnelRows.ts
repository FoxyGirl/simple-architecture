import type { FunnelStageCount } from '~/types/analytics';
import { pluralize } from '~/utils/pluralize';
import type { FunnelRow } from '../../types';
import type { FunnelRowsParams } from './types';

import type { FunnelStage } from '~/constants';
import { FUNNEL_STAGE } from '~/constants';

const STAGE_ORDER: readonly FunnelStage[] = [
  FUNNEL_STAGE.FLOW_START,
  FUNNEL_STAGE.HALL_SELECT,
  FUNNEL_STAGE.SHOWTIME_SELECT,
  FUNNEL_STAGE.SEAT_SELECT,
  FUNNEL_STAGE.SUMMARY_OPEN,
  FUNNEL_STAGE.PURCHASED,
];

const STAGE_LABELS: Record<FunnelStage, string> = {
  [FUNNEL_STAGE.FLOW_START]: 'Flow started',
  [FUNNEL_STAGE.HALL_SELECT]: 'Hall selected',
  [FUNNEL_STAGE.SHOWTIME_SELECT]: 'Showtime selected',
  [FUNNEL_STAGE.SEAT_SELECT]: 'Seat selected',
  [FUNNEL_STAGE.SUMMARY_OPEN]: 'Summary opened',
  [FUNNEL_STAGE.PURCHASED]: 'Purchased',
};

const percentOf = (value: number, total: number): number =>
  total === 0 ? 0 : Math.round((value / total) * 100);

const countLabel = (count: number): string =>
  `${count} ${pluralize(count, 'attempt')}`;

/**
 * Builds the prepared funnel stage rows: the canonical stage order, the
 * conversion against the started attempts, the drop-off from the previous
 * stage and the bar width. Stages missing from the aggregate render as zero
 * rows, so the table keeps its shape on partial data.
 */
export const buildFunnelRows = ({ stages }: FunnelRowsParams): FunnelRow[] => {
  const byStage = new Map<FunnelStage, FunnelStageCount>(
    stages.map((row) => [row.stage, row]),
  );
  const startedAttempts = byStage.get(FUNNEL_STAGE.FLOW_START)?.attempts ?? 0;
  let previousAttempts = 0;

  return STAGE_ORDER.map((stage, index) => {
    const row = byStage.get(stage);
    const attempts = row?.attempts ?? 0;
    const identities = row?.identities ?? 0;
    const conversionPercent = percentOf(attempts, startedAttempts);
    const dropOffCount =
      index === 0 ? 0 : Math.max(0, previousAttempts - attempts);
    const dropOffPercent =
      index === 0 ? 0 : percentOf(dropOffCount, previousAttempts);

    previousAttempts = attempts;

    return {
      stage,
      label: STAGE_LABELS[stage],
      attempts,
      identities,
      attemptsLabel: countLabel(attempts),
      identitiesLabel: `${identities} ${pluralize(identities, 'identity', 'identities')}`,
      conversionLabel: `${conversionPercent}% of started`,
      dropOffLabel: index === 0 ? null : `${dropOffCount} (${dropOffPercent}%)`,
      barWidth: conversionPercent,
    };
  });
};
