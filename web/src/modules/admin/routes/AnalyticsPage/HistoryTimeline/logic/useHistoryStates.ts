import { firstMatching } from '~/utils/firstMatching';
import { isFailed } from '~/utils/request-state/isFailed';
import { isReady } from '~/utils/request-state/isReady';
import { getIsAwaitingSelection } from './utils/getIsAwaitingSelection';
import { getIsEmptyFilteredHistory } from './utils/getIsEmptyFilteredHistory';
import { getIsEmptyHistory } from './utils/getIsEmptyHistory';
import type { HistoryStateParams } from './utils/types';

import { FLASH_GUARD_DELAY_MS } from '../constants';

import { useDelayedFlag } from './useDelayedFlag';

/**
 * The state-interpretation aspect of the HistoryTimeline presenter: reads the
 * request flags and both event counts, and prepares the View-facing states —
 * ready/failed, the first matching empty message, and the flash-guarded
 * loading and empty flags that hide states settling inside the guard window.
 */
export const useHistoryStates = (historyState: HistoryStateParams) => {
  const { isLoading, isError } = historyState;

  const isHistoryReady = isReady({ isLoading, isError });
  const isHistoryFailed = isFailed({ isLoading, isError });

  const isAwaitingSelection = getIsAwaitingSelection(historyState);
  const isEmpty = getIsEmptyHistory(historyState);
  const isEmptyFiltered = getIsEmptyFilteredHistory(historyState);

  // Anti-flash guard: a state that settles within the window never renders;
  // failed and awaiting-selection are stable states and stay immediate.
  const isHistoryLoadingDelayed = useDelayedFlag({
    value: isLoading,
    delayMs: FLASH_GUARD_DELAY_MS,
  });
  const isEmptyDelayed = useDelayedFlag({
    value: isEmpty,
    delayMs: FLASH_GUARD_DELAY_MS,
  });

  const emptyMessage = firstMatching([
    [isAwaitingSelection, () => 'Select an identity to see its history.'],
    [isEmptyDelayed, () => 'No events recorded for this identity yet.'],
    [isEmptyFiltered, () => 'No events match the filters.'],
  ]);

  return {
    isHistoryLoading: isHistoryLoadingDelayed,
    isHistoryReady,
    isHistoryFailed,
    emptyMessage,
  };
};
