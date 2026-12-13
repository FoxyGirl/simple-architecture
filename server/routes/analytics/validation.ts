import type { AnalyticsEventEntry } from './types';

// Recorded decisions: ingestion is fire-and-forget, so validation only
// protects the store from garbage — a batch is an `{ events: [...] }`
// envelope of at most MAX_BATCH_SIZE entries; an entry is a plain object
// with a non-empty event name of at most MAX_EVENT_NAME_LENGTH characters
// (trimmed), an optional plain-object payload and an optional string
// `anonymousId` (attribution decides what a blank one means). Anything
// else is discarded per entry — never per batch — and the route answers
// 400 only for a malformed envelope or an oversize batch.

/** The most events one batch may carry; a larger batch is rejected 400. */
export const MAX_BATCH_SIZE = 100;

/** The longest accepted event name; longer entries are discarded. */
export const MAX_EVENT_NAME_LENGTH = 100;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Whether the body is the `{ events: [...] }` batch envelope. */
export const isEventBatchBody = (
  body: unknown,
): body is { events: unknown[] } =>
  isPlainObject(body) && Array.isArray(body.events);

/** Whether the batch stays within MAX_BATCH_SIZE entries. */
export const isBatchWithinSizeLimit = (events: readonly unknown[]): boolean =>
  events.length <= MAX_BATCH_SIZE;

/** Whether one batch entry has the accepted event shape. */
export const isEventEntry = (entry: unknown): entry is AnalyticsEventEntry => {
  if (!isPlainObject(entry)) return false;

  const { name, payload, anonymousId } = entry;
  const trimmedName = typeof name === 'string' ? name.trim() : '';

  if (trimmedName === '' || trimmedName.length > MAX_EVENT_NAME_LENGTH) {
    return false;
  }

  if (payload !== undefined && !isPlainObject(payload)) return false;

  return anonymousId === undefined || typeof anonymousId === 'string';
};
