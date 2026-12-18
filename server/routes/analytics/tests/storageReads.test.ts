import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANALYTICS_USER_KIND as KIND } from '../constants';

import {
  addEvent,
  eventsByUserId,
  getUserEvents,
  listUserSummaries,
} from '../storage';
import { ADA, resetStoreWithFrozenClock, T0, VISITOR } from './fixtures';

describe('analytics storage reads', () => {
  beforeEach(resetStoreWithFrozenClock);

  afterEach(() => {
    vi.useRealTimers();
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
