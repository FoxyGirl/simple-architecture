import type {
  AnalyticsEvent,
  AnalyticsUserSummary,
  TicketFunnel,
} from '~/types/analytics';

import type { STATUS } from '~/constants';

/**
 * The load status of one analytics region, taken from the shared `STATUS`
 * vocabulary: `'idle'` before the first run of the region, `'loading'` while
 * its Task is in flight, then the settled `'success'` or `'error'` of the
 * last run. The viewer page reads these regions through the selectors and
 * prepares its view flags from them.
 */
export type AnalyticsRegionStatus =
  | typeof STATUS.IDLE
  | typeof STATUS.LOADING
  | typeof STATUS.SUCCESS
  | typeof STATUS.ERROR;

/**
 * The analytics Entity state: the identity list, the selected identity's
 * history and the ticket funnel, all stored verbatim as the backend served
 * them, the applied selection and the load status of each region. The three
 * regions settle independently — a users run never touches the history or the
 * funnel and vice versa — and a new selection invalidates the history of the
 * previous identity.
 */
export type AnalyticsState = {
  /** The last fetched identity list, users first then anonymous visitors. */
  users: AnalyticsUserSummary[];
  /** The identity whose history the viewer shows; null before a selection. */
  selectedUserId: string | null;
  /** The last fetched history of the selected identity, ascending. */
  events: AnalyticsEvent[];
  /** The last fetched ticket purchase funnel; null before the first run. */
  funnel: TicketFunnel | null;
  /** The load status of the identity-list region. */
  usersStatus: AnalyticsRegionStatus;
  /** The load status of the selected identity's history region. */
  eventsStatus: AnalyticsRegionStatus;
  /** The load status of the ticket funnel region. */
  funnelStatus: AnalyticsRegionStatus;
};
