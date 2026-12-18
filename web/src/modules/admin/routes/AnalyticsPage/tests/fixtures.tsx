import { Provider } from 'react-redux';

import { store } from '~/store';

import type { AnalyticsUserSummary } from '~/types/analytics';

import { ANALYTICS_USER_KIND } from '~/constants';

/** A fixed December 11, 2026 moment: the suites' clock base. */
export const at = (h: number, m: number, s: number): number =>
  new Date(2026, 11, 11, h, m, s).getTime();

export const user = (
  id: string,
  eventCount: number,
  lastEventAt: number,
): AnalyticsUserSummary => ({
  id,
  kind: ANALYTICS_USER_KIND.USER,
  label: id,
  eventCount,
  lastEventAt,
});

export const USERS: AnalyticsUserSummary[] = [
  user('admin@test.dev', 3, at(12, 4, 33)),
];

/** The page's store provider, wired into `renderHook`'s `wrapper`. */
export const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);
