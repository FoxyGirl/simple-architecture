import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ANALYTICS_EVENT } from '~/libs/analytics';

import { store } from '~/store';
import {
  selectAnalyticsEvents,
  selectAnalyticsEventsStatus,
  setAnalyticsEvents,
  setAnalyticsSelection,
  setAnalyticsUsers,
} from '~/store/analytics';

import type { AnalyticsEvent, AnalyticsUserSummary } from '~/types/analytics';

import { ANALYTICS_USER_KIND } from '~/constants';
import { ALL_EVENTS_LABEL } from '../constants';

import {
  USERS,
  at,
  chip,
  event,
  expectChipPressed,
  seedHistory,
  setup,
} from './helpers';

const OTHER_USER: AnalyticsUserSummary = {
  id: 'visitor@test.dev',
  kind: ANALYTICS_USER_KIND.USER,
  label: 'visitor@test.dev',
  eventCount: 2,
  lastEventAt: at(11, 13, 0, 0),
};

const otherEvent = (
  id: string,
  name: string,
  payload: Record<string, unknown>,
  timestamp: number,
): AnalyticsEvent => ({
  ...event(id, name, payload, timestamp),
  userId: OTHER_USER.id,
});

const OTHER_EVENTS: AnalyticsEvent[] = [
  otherEvent(
    'o1',
    ANALYTICS_EVENT.SEARCH_SUBMIT,
    { query: 'other' },
    at(11, 12, 30, 0),
  ),
  otherEvent(
    'o2',
    ANALYTICS_EVENT.PAGE_VIEW,
    { path: '/search' },
    at(11, 12, 31, 0),
  ),
];

describe('HistoryTimeline filter persistence', () => {
  beforeEach(() => seedHistory());

  afterEach(cleanup);

  it('survives identity switches without storage or URL writes and resets on remount', () => {
    store.dispatch(setAnalyticsUsers([...USERS, OTHER_USER]));
    setup();

    const url = window.location.href;
    const storageLength = window.localStorage.length;
    const eventsBefore = selectAnalyticsEvents(store.getState());
    const statusBefore = selectAnalyticsEventsStatus(store.getState());

    fireEvent.click(chip('Search'));

    expect(selectAnalyticsEvents(store.getState())).toBe(eventsBefore);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(statusBefore);
    expect(window.location.href).toBe(url);
    expect(window.localStorage.length).toBe(storageLength);

    act(() => {
      store.dispatch(setAnalyticsSelection(OTHER_USER.id));
      store.dispatch(setAnalyticsEvents(OTHER_EVENTS));
    });

    expect(screen.getByText(OTHER_USER.label)).toBeVisible();
    expectChipPressed('Search', true);
    expectChipPressed(ALL_EVENTS_LABEL, false);
    expect(screen.getByText('Performed a search: "other"')).toBeVisible();
    expect(
      screen.queryByText('Opened the page /search'),
    ).not.toBeInTheDocument();

    cleanup();
    setup();

    expectChipPressed(ALL_EVENTS_LABEL, true);
    expectChipPressed('Search', false);
    expect(screen.getByText('Opened the page /search')).toBeVisible();
    expect(screen.getByText('2 events · signed-in user')).toBeVisible();
  });
});
