import { beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import {
  selectAnalyticsEvents,
  selectAnalyticsEventsStatus,
  selectAnalyticsSelectedUserId,
  setAnalyticsEvents,
  setAnalyticsSelection,
} from '~/store/analytics';

import { STATUS } from '~/constants';

import { setAnalyticsUser } from '../setAnalyticsUser';
import { SENTINEL_EVENTS } from './helpers';

const ID = 'user+one@test.dev';

describe('setAnalyticsUser Task', () => {
  beforeEach(() => {
    store.dispatch(setAnalyticsSelection('previous@test.dev'));
    store.dispatch(setAnalyticsEvents(SENTINEL_EVENTS));
  });

  it('applies the selection and resets the history region up front', () => {
    setAnalyticsUser(ID);

    expect(selectAnalyticsSelectedUserId(store.getState())).toBe(ID);
    expect(selectAnalyticsEvents(store.getState())).toEqual([]);
    expect(selectAnalyticsEventsStatus(store.getState())).toBe(STATUS.IDLE);
  });
});
