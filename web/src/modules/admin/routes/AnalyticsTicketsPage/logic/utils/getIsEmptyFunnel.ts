import { isReady } from '~/utils/request-state/isReady';
import type { FunnelStateParams } from './types';

/**
 * Whether the funnel renders its empty state: the request finished without
 * an error and the loaded aggregate has no attempts. A loading or failed
 * request keeps its own panel, and the pre-load `null` aggregate is not empty
 * (the first run is about to start).
 */
export const getIsEmptyFunnel = ({
  isLoading,
  isError,
  funnel,
}: FunnelStateParams): boolean =>
  isReady({ isLoading, isError }) &&
  funnel !== null &&
  funnel.stages.every((row) => row.attempts === 0);
