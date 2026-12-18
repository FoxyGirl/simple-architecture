import { beforeEach, describe, expect, it } from 'vitest';

import type { AnalyticsUserSummary } from '~/types/analytics';

import { STATUS } from '~/constants';

import {
  selectAnalyticsEvents,
  selectAnalyticsEventsStatus,
  selectAnalyticsUsers,
  selectAnalyticsUsersStatus,
  setAnalyticsEvents,
  setAnalyticsEventsStatus,
  setAnalyticsUsers,
  setAnalyticsUsersStatus,
} from '..';
import { createTestStore, EVENTS, USERS } from './helpers';

describe('analytics entity', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('starts with no identities, no selection and both regions idle', () => {
    expect(store.getState().analytics).toEqual({
      users: [],
      selectedUserId: null,
      events: [],
      usersStatus: STATUS.IDLE,
      eventsStatus: STATUS.IDLE,
    });
  });

  it('stores the fetched identity list verbatim and settles its region', () => {
    store.dispatch(setAnalyticsUsers(USERS));

    expect(selectAnalyticsUsers(store.getState())).toEqual(USERS);
    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.SUCCESS);
  });

  it('replaces the previous list wholesale instead of merging', () => {
    store.dispatch(setAnalyticsUsers(USERS));
    store.dispatch(setAnalyticsUsers([USERS[0] as AnalyticsUserSummary]));

    expect(selectAnalyticsUsers(store.getState())).toEqual([USERS[0]]);
  });

  it('reports the users region status transitions verbatim', () => {
    store.dispatch(setAnalyticsUsersStatus(STATUS.LOADING));
    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.LOADING);

    store.dispatch(setAnalyticsUsersStatus(STATUS.ERROR));
    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.ERROR);
  });

  it('stores the fetched history verbatim and settles its region', () => {
    store.dispatch(setAnalyticsEvents(EVENTS));

    expect(selectAnalyticsEvents(store.getState())).toEqual(EVENTS);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.SUCCESS);
  });

  it('keeps the users and events regions independent', () => {
    store.dispatch(setAnalyticsUsers(USERS));
    store.dispatch(setAnalyticsEventsStatus(STATUS.LOADING));

    expect(selectAnalyticsUsersStatus(store.getState())).toBe(STATUS.SUCCESS);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.LOADING);
  });
});
