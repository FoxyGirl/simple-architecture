import { useDeferredValue } from 'react';

import { firstMatching } from '~/utils/firstMatching';
import { isFailed } from '~/utils/request-state/isFailed';
import { isReady } from '~/utils/request-state/isReady';

import { getIsAwaitingSelection } from './utils/getIsAwaitingSelection';
import { getIsEmptyFilteredHistory } from './utils/getIsEmptyFilteredHistory';
import { getIsEmptyHistory } from './utils/getIsEmptyHistory';

import type { HistoryStateParams } from './utils/types';

/**
 * The state-interpretation aspect of the HistoryTimeline presenter: reads the
 * request flags and both event counts, and prepares the View-facing states —
 * ready/failed, the first matching empty message, and the deferred variants
 * of the loading and empty flags that suppress one-frame flashes.
 */
export const useHistoryStates = (historyState: HistoryStateParams) => {
  const { isLoading, isError } = historyState;

  const isHistoryReady = isReady({ isLoading, isError });
  const isHistoryFailed = isFailed({ isLoading, isError });

  const isAwaitingSelection = getIsAwaitingSelection(historyState);
  const isEmpty = getIsEmptyHistory(historyState);
  const isEmptyFiltered = getIsEmptyFilteredHistory(historyState);

  // Deferred anti-flash flags: superseded transition renders never paint.
  const deferredIsHistoryLoading = useDeferredValue(isLoading);
  const deferredIsEmpty = useDeferredValue(isEmpty);

  const emptyMessage = firstMatching([
    [isAwaitingSelection, () => 'Select an identity to see its history.'],
    [deferredIsEmpty, () => 'No events recorded for this identity yet.'],
    [isEmptyFiltered, () => 'No events match the filters.'],
  ]);

  return {
    isHistoryLoading: deferredIsHistoryLoading,
    isHistoryReady,
    isHistoryFailed,
    emptyMessage,
  };
};
