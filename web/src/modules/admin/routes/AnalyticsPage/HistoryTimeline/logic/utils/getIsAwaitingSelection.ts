import { isReady } from '~/utils/request-state/isReady';

import type { AwaitingSelectionParams } from './types';

/**
 * Whether the Timeline asks for an identity: the history request finished
 * without an error and no identity is applied yet. A loading or failed
 * request keeps its own panel instead of the prompt.
 */
export const getIsAwaitingSelection = ({
  isLoading,
  isError,
  hasSelection,
}: AwaitingSelectionParams): boolean =>
  isReady({ isLoading, isError }) && !hasSelection;
