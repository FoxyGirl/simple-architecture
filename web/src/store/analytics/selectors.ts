import type { RootState } from '../types';
import type { AnalyticsState } from './types';

/** The last fetched identity list, users first then anonymous visitors. */
export const selectAnalyticsUsers = (
  state: RootState,
): AnalyticsState['users'] => state.analytics.users;

/** The identity whose history the viewer shows, null before a selection. */
export const selectAnalyticsSelectedUserId = (
  state: RootState,
): AnalyticsState['selectedUserId'] => state.analytics.selectedUserId;

/** The last fetched history of the selected identity, ascending. */
export const selectAnalyticsEvents = (
  state: RootState,
): AnalyticsState['events'] => state.analytics.events;

/** The last fetched ticket purchase funnel, null before the first run. */
export const selectAnalyticsFunnel = (
  state: RootState,
): AnalyticsState['funnel'] => state.analytics.funnel;

/** The load status of the identity-list region. */
export const selectAnalyticsUsersStatus = (
  state: RootState,
): AnalyticsState['usersStatus'] => state.analytics.usersStatus;

/** The load status of the selected identity's history region. */
export const selectAnalyticsEventsStatus = (
  state: RootState,
): AnalyticsState['eventsStatus'] => state.analytics.eventsStatus;

/** The load status of the ticket funnel region. */
export const selectAnalyticsFunnelStatus = (
  state: RootState,
): AnalyticsState['funnelStatus'] => state.analytics.funnelStatus;
