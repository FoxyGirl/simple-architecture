import { pluralize } from '~/utils/pluralize';
import type { FunnelStatRow } from '../../types';
import type { StoppedRowsParams } from './types';

/**
 * Prepares the stopped-at side list: each unfinished-attempt entry takes
 * the label of its prepared stage row — falling back to the raw stage name
 * when the aggregate served no row for it — and a formatted attempt count.
 */
export const buildStoppedRows = ({
  stoppedAt,
  stageRows,
}: StoppedRowsParams): FunnelStatRow[] => {
  const labels = new Map(stageRows.map((row) => [row.stage, row.label]));

  return stoppedAt.map((entry) => ({
    key: entry.stage,
    label: labels.get(entry.stage) ?? entry.stage,
    value: `${entry.attempts} ${pluralize(entry.attempts, 'attempt')}`,
  }));
};
