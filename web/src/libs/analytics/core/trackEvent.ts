import type { AnalyticsEvent } from '../types';

import { getAnalyticsConfig } from './configure';
import {
  ensureFlushTimer,
  ensurePagehideListener,
  flushAnalytics,
} from './flush';
import { getQueueSize, pushEvent } from './queue';

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Garbage resilience: a non-string or blank name never queues (mirroring
// the server-side entry validation), a non-object payload normalizes to
// `{}` and a blank attribution stamp is omitted from the wire entry.
const toEvent = (
  name: unknown,
  payload: unknown,
  anonymousId: unknown,
): AnalyticsEvent | null => {
  if (typeof name !== 'string' || name.trim() === '') return null;

  const event: AnalyticsEvent = {
    name,
    payload: isPlainObject(payload) ? payload : {},
  };

  if (typeof anonymousId === 'string' && anonymousId.trim() !== '') {
    event.anonymousId = anonymousId.trim();
  }

  return event;
};

/**
 * Enqueues one analytics event — the lib's only write entry point. Never
 * throws: garbage names are dropped, garbage payloads normalize to `{}`.
 * A full queue is handed to the transport before the new event is appended,
 * so reaching `maxQueueSize` flushes instead of dropping the oldest events;
 * the newcomer starts a fresh queue. While the transport is inert (no
 * endpoint) nothing is deliverable, so a full queue drops the incoming
 * event instead of growing — the queue never exceeds `maxQueueSize` and
 * nothing is ever evicted from it. Enqueuing at or past `flushThreshold`
 * flushes the whole queue as a single batch immediately; below the threshold
 * the interval flush picks the events up. Every call also arms the `pagehide`
 * listener and the interval timer — both idempotent, and armed even when the
 * event was dropped — so tracking is safe from any context.
 */
export const trackEvent = (
  name: string,
  payload: Record<string, unknown> = {},
  anonymousId?: string,
): void => {
  try {
    const event = toEvent(name, payload, anonymousId);

    if (event === null) {
      return;
    }

    const { flushThreshold, maxQueueSize } = getAnalyticsConfig();

    // The queue is full: attempt to deliver what accumulated and start
    // collecting anew, rather than evicting the oldest events.
    if (getQueueSize() >= maxQueueSize) {
      flushAnalytics();
    }

    // Still full means the flush was inert (no endpoint configured) and
    // nothing is deliverable: drop the newcomer instead of growing.
    if (getQueueSize() < maxQueueSize) {
      pushEvent(event);
    }

    // Registered even for a dropped event, so the pagehide path and the
    // interval never stay un-armed; the interval the flush above stopped is
    // restarted here.
    ensurePagehideListener();
    ensureFlushTimer();

    if (getQueueSize() >= flushThreshold) {
      flushAnalytics();
    }
  } catch {
    // The lib never throws outward: tracking must not break consumers.
  }
};
