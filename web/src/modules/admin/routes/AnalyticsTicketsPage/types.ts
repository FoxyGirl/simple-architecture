import type { FunnelStage } from '~/constants';

/**
 * One prepared stage row of the funnel: the backend stage counts plus the
 * conversion against the started attempts, the drop-off from the previous
 * stage and the bar width the View renders.
 */
export type FunnelRow = {
  stage: FunnelStage;
  label: string;
  attempts: number;
  identities: number;
  attemptsLabel: string;
  identitiesLabel: string;
  conversionLabel: string;
  dropOffLabel: string | null;
  barWidth: number;
};

/**
 * One prepared row of a side list: the key React uses, the label the View
 * renders and the already-formatted value (a count or a count label).
 */
export type FunnelStatRow = {
  key: string;
  label: string;
  value: string;
};
