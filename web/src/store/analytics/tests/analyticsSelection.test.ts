import { beforeEach, describe, expect, it } from 'vitest';

import { STATUS } from '~/constants';

import {
  selectAnalyticsEvents,
  selectAnalyticsEventsStatus,
  selectAnalyticsSelectedUserId,
  selectAnalyticsUsers,
  setAnalyticsEvents,
  setAnalyticsEventsStatus,
  setAnalyticsSelection,
  setAnalyticsUsers,
} from '..';
import { createTestStore, EVENTS, USERS } from './helpers';

// The selection region of the analytics entity: choosing an identity is the
// applied selection of the viewer and invalidates the history of the previous
// one up front, so the Timeline can never show another identity's events.
describe('analytics selection', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('applies a selection and resets the history region', () => {
    store.dispatch(setAnalyticsUsers(USERS));
    store.dispatch(setAnalyticsEvents(EVENTS));
    store.dispatch(setAnalyticsEventsStatus(STATUS.SUCCESS));

    store.dispatch(setAnalyticsSelection('admin@test.dev'));

    expect(selectAnalyticsSelectedUserId(store.getState())).toBe(
      'admin@test.dev',
    );
    expect(selectAnalyticsEvents(store.getState())).toEqual([]);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.IDLE);
    expect(selectAnalyticsUsers(store.getState())).toEqual(USERS);
  });

  it('clears the selection back to an idle empty history', () => {
    store.dispatch(setAnalyticsSelection('admin@test.dev'));
    store.dispatch(setAnalyticsSelection(null));

    expect(selectAnalyticsSelectedUserId(store.getState())).toBeNull();
    expect(selectAnalyticsEvents(store.getState())).toEqual([]);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.IDLE);
  });
});
