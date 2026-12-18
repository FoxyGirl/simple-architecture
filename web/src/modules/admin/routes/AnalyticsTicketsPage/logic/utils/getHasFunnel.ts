import { isReady } from '~/utils/request-state/isReady';
import type { FunnelStateParams } from './types';

/**
 * Whether the funnel renders its stage rows: the request finished without an
 * error and the loaded aggregate has at least one started attempt. The
 * counterpart of `getIsEmptyFunnel`; a loading or failed request has no rows
 * and keeps its own panel.
 */
export const getHasFunnel = ({
  isLoading,
  isError,
  funnel,
}: FunnelStateParams): boolean =>
  isReady({ isLoading, isError }) &&
  funnel !== null &&
  funnel.stages.some((row) => row.attempts > 0);
