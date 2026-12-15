import { isReady } from '~/utils/request-state/isReady';

import type { HistoryStateParams } from './types';

/**
 * Whether the applied identity has no recorded events: the history request
 * finished without an error, an identity is selected and its history is empty.
 * A loading or failed request keeps its own panel instead.
 */
export const getIsEmptyHistory = ({
  isLoading,
  isError,
  hasSelection,
  eventsCount,
}: HistoryStateParams): boolean =>
  isReady({ isLoading, isError }) && hasSelection && eventsCount === 0;
