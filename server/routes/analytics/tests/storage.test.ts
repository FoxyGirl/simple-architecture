import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANALYTICS_USER_KIND as KIND } from '../constants';
import {
  addEvent,
  eventsByUserId,
  getUserEvents,
  listUserSummaries,
  resetAnalyticsEvents,
} from '../storage';

const ADA = 'ada@example.com';
const VISITOR = '9b2f7c31-5a4e-4d0b-9c2f-1e8a7b6c5d4e';
const T0 = Date.parse('2026-12-11T10:00:00.000Z');

describe('analytics storage', () => {
  beforeEach(() => {
    resetAnalyticsEvents();
    vi.useFakeTimers();
    vi.setSystemTime(T0);
  });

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

  it('listUserSummaries lists users first, then anonymous visitors', () => {
    eventsByUserId['ghost@example.com'] = [];
    addEvent({ name: 'page_view', anonymousId: VISITOR }, null);
    vi.advanceTimersByTime(1000);
    addEvent({ name: 'search_submit' }, ADA);
    vi.advanceTimersByTime(1000);
    addEvent({ name: 'search_input' }, ADA);

    const rows = listUserSummaries();

    expect(rows.map((row) => row.id)).toEqual([ADA, VISITOR]);
    expect(rows.map((row) => row.kind)).toEqual([KIND.USER, KIND.ANONYMOUS]);
    expect(rows.map((row) => row.eventCount)).toEqual([2, 1]);
    expect(rows.map((row) => row.lastEventAt)).toEqual([T0 + 2000, T0]);
    expect(rows[0]?.label).toBe(ADA);
    expect(rows.every((row) => row.eventCount > 0)).toBe(true);
  });

  it('getUserEvents serves the history ascending by timestamp', () => {
    vi.setSystemTime(T0 + 5000);
    addEvent({ name: 'late', anonymousId: VISITOR }, null);
    vi.setSystemTime(T0 + 1000);
    addEvent({ name: 'early', anonymousId: VISITOR }, null);

    const history = getUserEvents(VISITOR);

    expect(history.map((event) => event.name)).toEqual(['early', 'late']);
    expect(history[0]?.timestamp).toBeLessThan(history[1]?.timestamp ?? 0);
  });

  it('getUserEvents answers [] for an unknown id, copying the list', () => {
    addEvent({ name: 'page_view', anonymousId: VISITOR }, null);

    expect(getUserEvents('nobody')).toEqual([]);

    const history = getUserEvents(VISITOR);

    history.pop();

    expect(getUserEvents(VISITOR)).toHaveLength(1);
  });
});
