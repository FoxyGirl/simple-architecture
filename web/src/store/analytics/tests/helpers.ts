import { configureStore } from '@reduxjs/toolkit';

import type {
  AnalyticsEvent,
  AnalyticsUserSummary,
  TicketFunnel,
} from '~/types/analytics';

import { ANALYTICS_USER_KIND } from '~/constants';

import { analyticsReducer } from '../../analytics';
import { favoritesReducer } from '../../favorites';
import { featureFlagsReducer } from '../../featureFlags';
import { sessionReducer } from '../../session';
import { showsReducer } from '../../shows';
import { ticketPurchaseReducer } from '../../ticketPurchase';
import { ticketsReducer } from '../../tickets';

// Shared fixtures for the analytics entity suites.

export const user = (id: string, eventCount: number): AnalyticsUserSummary => ({
  id,
  kind: ANALYTICS_USER_KIND.USER,
  label: id,
  eventCount,
  lastEventAt: 1765450000000,
});

export const historyEvent = (
  id: string,
  timestamp: number,
): AnalyticsEvent => ({
  id,
  userId: 'admin@test.dev',
  userKind: ANALYTICS_USER_KIND.USER,
  // A fixture name outside the catalog: the catalog suite forbids event
  // name literals anywhere but events.ts, and the Entity reads names
  // opaquely, so fixtures carry an arbitrary snake_case name.
  name: 'fixture_event',
  payload: { query: 'breaking bad' },
  timestamp,
});

export const USERS = [user('admin@test.dev', 128), user('user@test.dev', 42)];
export const EVENTS = [historyEvent('e1', 100), historyEvent('e2', 200)];
export const FUNNEL: TicketFunnel = {
  stages: [
    { stage: 'flow_start', attempts: 12, identities: 9 },
    { stage: 'purchased', attempts: 2, identities: 2 },
  ],
  outcomes: { purchased: 2, error: 1, abandoned: 9 },
  stoppedAt: [{ stage: 'flow_start', attempts: 4 }],
  errorReasons: [{ message: 'Payment declined', count: 1 }],
  signInDetours: 3,
  generatedAt: 1765450000000,
};

// A store owning the analytics entity: the Entity is independent of any other
// module, so its suites exercise it in isolation. The other reducers are
// mounted only because the RootState selectors are typed against the whole
// store shape, exactly as in the sibling entity suites.
export const createTestStore = () =>
  configureStore({
    reducer: {
      shows: showsReducer,
      favorites: favoritesReducer,
      session: sessionReducer,
      featureFlags: featureFlagsReducer,
      analytics: analyticsReducer,
      ticketPurchase: ticketPurchaseReducer,
      tickets: ticketsReducer,
    },
  });
