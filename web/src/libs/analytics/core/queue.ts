import type { AnalyticsEvent } from '../types';

// The module-scope bounded event queue (docs/libs.md: lib state is its own
// coordination internals, never Redux). FIFO with oldest-first eviction:
// when the queue outgrows its bound the oldest events make room for the
// newest — a stalled transport loses the stalest data, never the latest.
// The bound travels with each enqueue call so this module stays a leaf
// with no imports beyond the public types.
let events: AnalyticsEvent[] = [];

/** Appends one event, evicting the oldest ones beyond `maxSize`. */
export const enqueueEvent = (event: AnalyticsEvent, maxSize: number): void => {
  events.push(event);

  if (events.length > maxSize) {
    events.splice(0, events.length - maxSize);
  }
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
