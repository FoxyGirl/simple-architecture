import type { AnalyticsEvent } from '../types';

// The module-scope event queue (docs/libs.md: lib state is its own
// coordination internals, never Redux). A plain FIFO mechanism with no
// knowledge of any bound: `trackEvent` owns the batching policy and keeps
// the queue from ever growing past `maxQueueSize` (a full queue is flushed
// before the next event is appended, and while the transport is inert the
// incoming event is dropped instead). Nothing is ever evicted here, so a
// queued event only ever leaves through a drain. This module stays a leaf
// with no imports beyond the public types.
let events: AnalyticsEvent[] = [];

/** Appends one event; the bound is `trackEvent`'s policy, not this module's. */
export const pushEvent = (event: AnalyticsEvent): void => {
  events.push(event);
};

/** Removes and returns every queued event, in queue order. */
export const drainEvents = (): AnalyticsEvent[] => {
  const drained = events;

  events = [];

  return drained;
};

/** The number of events currently waiting for a flush. */
export const getQueueSize = (): number => events.length;

/** Empties the queue without producing a batch (the reset seam). */
export const clearQueue = (): void => {
  events = [];
};
