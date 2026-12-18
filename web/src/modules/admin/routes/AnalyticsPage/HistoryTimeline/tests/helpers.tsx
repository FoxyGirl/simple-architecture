import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { expect } from 'vitest';

import { ANALYTICS_EVENT } from '~/libs/analytics';

import { store } from '~/store';
import {
  setAnalyticsEvents,
  setAnalyticsSelection,
  setAnalyticsUsers,
} from '~/store/analytics';

import type { AnalyticsEvent, AnalyticsUserSummary } from '~/types/analytics';

import { ANALYTICS_USER_KIND } from '~/constants';

import { HistoryTimeline } from '../HistoryTimeline';

import styles from '../HistoryTimeline.module.css';

// Shared fixtures for the HistoryTimeline suites.

export const at = (day: number, h: number, m: number, s: number): number =>
  new Date(2026, 11, day, h, m, s).getTime();

export const event = (
  id: string,
  name: string,
  payload: Record<string, unknown>,
  timestamp: number,
): AnalyticsEvent => ({
  id,
  userId: 'admin@test.dev',
  userKind: ANALYTICS_USER_KIND.USER,
  name,
  payload,
  timestamp,
});

export const USERS: AnalyticsUserSummary[] = [
  {
    id: 'admin@test.dev',
    kind: ANALYTICS_USER_KIND.USER,
    label: 'admin@test.dev',
    eventCount: 6,
    lastEventAt: at(11, 12, 4, 33),
  },
];

// Ascending across two days, plus a foreign name the viewer must show as-is.
export const EVENTS: AnalyticsEvent[] = [
  event(
    'e1',
    ANALYTICS_EVENT.PAGE_VIEW,
    { path: '/favorites' },
    at(10, 21, 14, 7),
  ),
  event('e2', ANALYTICS_EVENT.SIGN_OUT, {}, at(10, 21, 16, 2)),
  event('e3', ANALYTICS_EVENT.APP_BOOT, {}, at(11, 9, 58, 12)),
  event(
    'e4',
    ANALYTICS_EVENT.SEARCH_SUBMIT,
    { query: 'breaking bad' },
    at(11, 10, 3, 31),
  ),
  event('e5', 'legacy_ping', { whatever: 1 }, at(11, 10, 5, 55)),
  event(
    'e6',
    ANALYTICS_EVENT.ANALYTICS_USER_SELECT,
    { userId: 'user@test.dev' },
    at(11, 12, 4, 33),
  ),
];

export const seedHistory = (events: AnalyticsEvent[] = EVENTS): void => {
  store.dispatch(setAnalyticsUsers(USERS));
  store.dispatch(setAnalyticsSelection('admin@test.dev'));
  store.dispatch(setAnalyticsEvents(events));
};

export const setup = (
  over: Partial<React.ComponentProps<typeof HistoryTimeline>> = {},
) =>
  render(
    <Provider store={store}>
      <HistoryTimeline
        isHistoryLoading={false}
        isHistoryError={false}
        historyErrorMessage={null}
        {...over}
      />
    </Provider>,
  );

export const dayHeadings = () =>
  screen.getAllByRole('heading').filter((heading) => heading.tagName === 'H3');

export const chip = (name: string) => screen.getByRole('button', { name });

export const chipRow = () => screen.getByRole('group', { name: 'Event kinds' });

export const CHIP_KIND_LABELS = [
  'Browsing',
  'Search',
  'Favorites',
  'Account',
  'Flags',
  'Tickets',
];

/** One chip's pressed state and accent outline, which must agree. */
export const expectChipPressed = (name: string, isPressed: boolean) => {
  const button = chip(name);

  expect(button).toHaveAttribute('aria-pressed', String(isPressed));
  expect(button.classList.contains(styles.chipActive)).toBe(isPressed);
};
