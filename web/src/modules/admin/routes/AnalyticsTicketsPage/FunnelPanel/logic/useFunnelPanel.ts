import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { selectAnalyticsFunnel } from '~/store/analytics';

import { pluralize } from '~/utils/pluralize';
import { buildFunnelRows } from '../../logic/utils/buildFunnelRows';
import { getHasFunnel } from '../../logic/utils/getHasFunnel';
import { getIsEmptyFunnel } from '../../logic/utils/getIsEmptyFunnel';
import type { FunnelRow, FunnelStatRow } from '../../types';

import type { FunnelOutcome } from '~/constants';
import { FUNNEL_OUTCOME } from '~/constants';

export type FunnelPanelParams = {
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
};

const OUTCOME_DEFINITIONS: { outcome: FunnelOutcome; label: string }[] = [
  { outcome: FUNNEL_OUTCOME.PURCHASED, label: 'Purchased' },
  { outcome: FUNNEL_OUTCOME.ERROR, label: 'Purchase errors' },
  { outcome: FUNNEL_OUTCOME.ABANDONED, label: 'Abandoned' },
];

/**
 * The FunnelPanel presenter: reads the loaded aggregate from the analytics
 * Entity, prepares the stage rows, the outcome rows and the stop-stage and
 * error-reason lists, and interprets the request flags into the empty and
 * has-data states the View renders. The View only composes the prepared rows.
 */
export const useFunnelPanel = ({
  isLoading,
  isError,
  errorMessage,
}: FunnelPanelParams) => {
  const funnel = useSelector(selectAnalyticsFunnel);
  const funnelState = { isLoading, isError, funnel };

  const isEmpty = getIsEmptyFunnel(funnelState);
  const hasFunnel = getHasFunnel(funnelState);

  const stageRows = useMemo<FunnelRow[]>(
    () => buildFunnelRows({ stages: funnel?.stages ?? [] }),
    [funnel],
  );

  const outcomeRows = useMemo<FunnelStatRow[]>(() => {
    if (funnel === null) return [];

    return OUTCOME_DEFINITIONS.map(({ outcome, label }) => ({
      key: outcome,
      label,
      value: String(funnel.outcomes[outcome]),
    }));
  }, [funnel]);

  const stoppedRows = useMemo<FunnelStatRow[]>(() => {
    if (funnel === null) return [];

    const labels = new Map(stageRows.map((row) => [row.stage, row.label]));

    return funnel.stoppedAt.map((entry) => ({
      key: entry.stage,
      label: labels.get(entry.stage) ?? entry.stage,
      value: `${entry.attempts} ${pluralize(entry.attempts, 'attempt')}`,
    }));
  }, [funnel, stageRows]);

  const errorReasonRows = useMemo<FunnelStatRow[]>(
    () =>
      (funnel?.errorReasons ?? []).map((reason) => ({
        key: reason.message,
        label: reason.message,
        value: String(reason.count),
      })),
    [funnel],
  );

  const signInDetours = funnel?.signInDetours ?? 0;

  return {
    isLoading,
    isError,
    errorMessage,
    isEmpty,
    hasFunnel,
    stageRows,
    outcomeRows,
    stoppedRows,
    errorReasonRows,
    signInDetours,
    signInDetoursLabel: pluralize(signInDetours, 'guest sign-in detour'),
  };
};
