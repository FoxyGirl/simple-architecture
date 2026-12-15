import { isReady } from '~/utils/request-state/isReady';

import type { HistoryStateParams } from './types';

/**
 * Whether the kind filters hide every event of a non-empty history: the
 * request is ready, an identity is selected, its history has events and none
 * of them match the selected kinds.
 */
export const getIsEmptyFilteredHistory = ({
  isLoading,
  isError,
  hasSelection,
  eventsCount,
  visibleEventsCount,
}: HistoryStateParams): boolean =>
  isReady({ isLoading, isError }) &&
  hasSelection &&
  eventsCount > 0 &&
  visibleEventsCount === 0;
