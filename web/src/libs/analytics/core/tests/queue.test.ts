import { beforeEach, describe, expect, it } from 'vitest';

import type { AnalyticsEvent } from '../../types';

import { clearQueue, drainEvents, getQueueSize, pushEvent } from '../queue';

const event = (name: string): AnalyticsEvent => ({ name, payload: {} });

describe('analytics queue', () => {
  beforeEach(clearQueue);

  it('enqueues in order and drains everything at once', () => {
    pushEvent(event('a'));
    pushEvent(event('b'));

    expect(getQueueSize()).toBe(2);

    const drained = drainEvents();

    expect(drained.map((queued) => queued.name)).toEqual(['a', 'b']);
    expect(getQueueSize()).toBe(0);
    expect(drainEvents()).toEqual([]);
  });

  it('drained arrays are detached from the queue', () => {
    pushEvent(event('a'));

    const drained = drainEvents();

    drained.pop();
    pushEvent(event('b'));

    expect(drainEvents().map((queued) => queued.name)).toEqual(['b']);
  });

  it('clearQueue empties without producing a batch', () => {
    pushEvent(event('a'));
    clearQueue();

    expect(getQueueSize()).toBe(0);
    expect(drainEvents()).toEqual([]);
  });
});
