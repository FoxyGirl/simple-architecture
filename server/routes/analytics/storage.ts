import { randomUUID } from 'node:crypto';

import type {
  AnalyticsEventEntry,
  AnalyticsUserSummary,
  StoredAnalyticsEvent,
} from './types';

import { ANALYTICS_USER_KIND } from './constants';

// The in-memory analytics event store required by PRD 015 Step 1: a plain
// object keyed by identity — the session email for signed-in users, the
// client-stamped visitor id for anonymous ones — each value the identity's
// events in arrival order. It lives in the server process memory: a restart
// clears everything, and the app-level suites reset it through the exported
// seam (the favorites/feature-flags pattern). Attribution is decided here at
// ingest time: a valid `anonymousId` wins over the session email (events
// tracked before sign-in and flushed after it stay anonymous); an entry
// with neither identity is dropped. The routes never call TVmaze.
export const eventsByUserId: Record<string, StoredAnalyticsEvent[]> = {};

/** The restart stand-in for the suites: drop every identity's events. */
export const resetAnalyticsEvents = (): void => {
  for (const userId of Object.keys(eventsByUserId))
    delete eventsByUserId[userId];
};

/**
 * Attributes and stores one validated entry under its identity, returning
 * the stored event — or `null` when neither a valid `anonymousId` nor a
 * session email identifies it (the entry is dropped). The timestamp is the
 * server-side ingest time; the id is a fresh `randomUUID`.
 */
export const addEvent = (
  entry: AnalyticsEventEntry,
  sessionEmail: string | null,
): StoredAnalyticsEvent | null => {
  const anonymousId = (entry.anonymousId ?? '').trim();
  const userId = anonymousId !== '' ? anonymousId : (sessionEmail ?? '');

  if (userId === '') return null;

  const event: StoredAnalyticsEvent = {
    id: randomUUID(),
    userId,
    userKind:
      anonymousId !== ''
        ? ANALYTICS_USER_KIND.ANONYMOUS
        : ANALYTICS_USER_KIND.USER,
    name: entry.name,
    payload: entry.payload ?? {},
    timestamp: Date.now(),
  };

  (eventsByUserId[userId] ??= []).push(event);

  return event;
};

/**
 * One summary row per identity that has events — signed-in users first,
 * then the anonymous visitors, each group in first-event order.
 */
export const listUserSummaries = (): AnalyticsUserSummary[] => {
  const summaries = Object.entries(eventsByUserId)
    .filter(([, events]) => events.length > 0)
    .map(([id, events]) => ({
      id,
      kind: events[0]?.userKind ?? ANALYTICS_USER_KIND.USER,
      label: id,
      eventCount: events.length,
      lastEventAt: events.reduce(
        (latest, event) => Math.max(latest, event.timestamp),
        0,
      ),
    }));

  return [
    ...summaries.filter((summary) => summary.kind === ANALYTICS_USER_KIND.USER),
    ...summaries.filter(
      (summary) => summary.kind === ANALYTICS_USER_KIND.ANONYMOUS,
    ),
  ];
};

/** The identity's history ascending by timestamp; an unknown id -> `[]`. */
export const getUserEvents = (userId: string): StoredAnalyticsEvent[] =>
  [...(eventsByUserId[userId] ?? [])].sort(
    (left, right) => left.timestamp - right.timestamp,
  );
