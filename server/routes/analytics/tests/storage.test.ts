import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANALYTICS_USER_KIND as KIND } from '../constants';

import {
  addEvent,
  eventsByUserId,
  getUserEvents,
  resetAnalyticsEvents,
} from '../storage';
import { ADA, resetStoreWithFrozenClock, T0, VISITOR } from './fixtures';

describe('analytics storage', () => {
  beforeEach(resetStoreWithFrozenClock);

  afterEach(() => {
    vi.useRealTimers();
  });

  it('attributes an event with a valid anonymousId to the visitor', () => {
    const stored = addEvent(
      { name: 'page_view', payload: { path: '/home' }, anonymousId: VISITOR },
      null,
    );

    expect(stored).toMatchObject({ userId: VISITOR, userKind: KIND.ANONYMOUS });
    expect(stored?.name).toBe('page_view');
    expect(stored?.payload).toEqual({ path: '/home' });
    expect(stored?.timestamp).toBe(T0);
    expect(stored?.id).not.toBe('');
    expect(eventsByUserId[VISITOR]).toEqual([stored]);
  });

  it('stores an event without a visitor id under the session email', () => {
    const stored = addEvent({ name: 'search_submit' }, ADA);

    expect(stored).toMatchObject({ userId: ADA, userKind: KIND.USER });
    expect(stored?.payload).toEqual({});
  });

  it('prefers the visitor id over a present session email', () => {
    // Tracked before sign-in, flushed after it: the event stays anonymous.
    const stored = addEvent({ name: 'page_view', anonymousId: VISITOR }, ADA);

    expect(stored?.userKind).toBe(KIND.ANONYMOUS);
    expect(stored?.userId).toBe(VISITOR);
    expect(eventsByUserId[ADA]).toBeUndefined();
  });

  it('drops an event with neither identity and trims the visitor id', () => {
    expect(addEvent({ name: 'page_view' }, null)).toBeNull();
    expect(addEvent({ name: 'x', anonymousId: '  ' }, null)).toBeNull();
    expect(eventsByUserId).toEqual({});

    const trimmed = addEvent({ name: 'a', anonymousId: ` ${VISITOR} ` }, null);

    expect(trimmed?.userId).toBe(VISITOR);
  });

  it('issues distinct ids; resetAnalyticsEvents empties the store', () => {
    const first = addEvent({ name: 'a', anonymousId: VISITOR }, null);
    const second = addEvent({ name: 'b', anonymousId: VISITOR }, null);

    expect(first?.id).not.toBe(second?.id);

    resetAnalyticsEvents();

    expect(eventsByUserId).toEqual({});
    expect(getUserEvents(VISITOR)).toEqual([]);
  });
});
