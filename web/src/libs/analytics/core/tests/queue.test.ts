import { beforeEach, describe, expect, it } from 'vitest';

import type { AnalyticsEvent } from '../../types';
import { clearQueue, drainEvents, enqueueEvent, getQueueSize } from '../queue';

const event = (name: string): AnalyticsEvent => ({ name, payload: {} });

describe('analytics queue', () => {
  beforeEach(clearQueue);

  it('enqueues in order and drains everything at once', () => {
    enqueueEvent(event('a'), 10);
    enqueueEvent(event('b'), 10);

    expect(getQueueSize()).toBe(2);

    const drained = drainEvents();

    expect(drained.map((queued) => queued.name)).toEqual(['a', 'b']);
    expect(getQueueSize()).toBe(0);
    expect(drainEvents()).toEqual([]);
  });

  it('evicts the oldest events beyond the bound', () => {
    for (const name of ['a', 'b', 'c', 'd', 'e']) enqueueEvent(event(name), 3);

    expect(getQueueSize()).toBe(3);
    expect(drainEvents().map((queued) => queued.name)).toEqual(['c', 'd', 'e']);
  });

  it('drained arrays are detached from the queue', () => {
    enqueueEvent(event('a'), 10);

    const drained = drainEvents();

    drained.pop();
    enqueueEvent(event('b'), 10);

    expect(drainEvents().map((queued) => queued.name)).toEqual(['b']);
  });

  it('clearQueue empties without producing a batch', () => {
    enqueueEvent(event('a'), 10);
    clearQueue();

    expect(getQueueSize()).toBe(0);
    expect(drainEvents()).toEqual([]);
  });
});
