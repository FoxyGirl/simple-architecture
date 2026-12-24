import type { RequestState } from '~/utils/request-state/types';

import type { AnalyticsUserKind } from '~/constants';

/** The selection gate the Timeline's empty states share. */
export type AwaitingSelectionParams = RequestState & {
  hasSelection: boolean;
};

/** The full history state: the selection gate plus both event counts. */
export type HistoryStateParams = AwaitingSelectionParams & {
  eventsCount: number;
  visibleEventsCount: number;
};

/** The selected identity's heading meta: its kind and the visible event count. */
export type HeadingMetaParams = {
  kind: AnalyticsUserKind | null;
  visibleEventsCount: number;
};
