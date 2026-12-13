import type { AnalyticsEvent } from '../types';

import { getAnalyticsConfig } from './configure';
import {
  ensureFlushTimer,
  ensurePagehideListener,
  flushAnalytics,
} from './flush';
import { enqueueEvent, getQueueSize } from './queue';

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
 * Enqueuing at or past `flushThreshold` flushes the whole queue as a
 * single batch immediately; below the threshold the interval flush picks
 * the events up. The first enqueue registers the `pagehide` listener and
 * starts the timer. While unconfigured (empty endpoint) events queue but
 * never send — tracking is inert and safe from any context.
 */
export const trackEvent = (
  name: string,
  payload: Record<string, unknown> = {},
  anonymousId?: string,
): void => {
  try {
    const event = toEvent(name, payload, anonymousId);

    if (event === null) return;

    const { flushThreshold, maxQueueSize } = getAnalyticsConfig();

    enqueueEvent(event, maxQueueSize);
    ensurePagehideListener();
    ensureFlushTimer();

    if (getQueueSize() >= flushThreshold) flushAnalytics();
  } catch {
    // The lib never throws outward: tracking must not break consumers.
  }
};
