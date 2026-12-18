import { Router } from 'express';

import {
  parseSessionCookie,
  requireAnalyticsViewer,
  resolveSessionEmail,
} from '@server/auth';
import { buildTicketFunnel } from './funnel';
import {
  addEvent,
  eventsByUserId,
  getUserEvents,
  listUserSummaries,
} from './storage';
import {
  isBatchWithinSizeLimit,
  isEventBatchBody,
  isEventEntry,
  MAX_BATCH_SIZE,
} from './validation';

/**
 * Analytics routes (PRD 015). Mounted under `/api` by `app.ts`, so they
 * answer `POST /api/analytics/events` with the fire-and-forget ingest of a
 * `{ events: [...] }` batch — public (no guard), 400 `{ error }` only for a
 * malformed envelope or a batch over MAX_BATCH_SIZE, invalid entries
 * discarded one by one, garbage never throws and the 200 `{ accepted }`
 * response never carries an event body. Attribution per entry: a valid
 * `anonymousId` wins (anonymous visitor), else the session cookie email
 * (signed-in user), else the entry is dropped. `GET /api/analytics/users`
 * and `GET /api/analytics/users/:id/events` serve the viewer data behind
 * `requireAnalyticsViewer` (session + the email-contains-`admin` rule).
 * `GET /api/analytics/funnel` serves the ticket purchase funnel aggregate
 * (PRD 020) behind the same guard, with no buy-ticket flag check.
 * Everything is served from the in-memory storage, never from TVmaze.
 */
export const analyticsRouter = Router();

// Express decodes route params once already; a stray `%` in an id must not
// throw, so the second (plan-mandated) decode falls back to the raw value.
const decodeId = (raw: string): string => {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

analyticsRouter.post('/analytics/events', (req, res) => {
  const body: unknown = req.body;

  if (!isEventBatchBody(body)) {
    res
      .status(400)
      .json({ error: 'Request body must carry an "events" array' });
    return;
  }

  if (!isBatchWithinSizeLimit(body.events)) {
    res.status(400).json({
      error: `A batch may carry at most ${MAX_BATCH_SIZE} events`,
    });
    return;
  }

  const sessionEmail = resolveSessionEmail(
    parseSessionCookie(req.headers.cookie),
  );

  let accepted = 0;

  for (const entry of body.events) {
    if (isEventEntry(entry) && addEvent(entry, sessionEmail) !== null) {
      accepted += 1;
    }
  }

  res.json({ accepted });
});

analyticsRouter.get('/analytics/users', (req, res) => {
  if (requireAnalyticsViewer(req, res) === null) return;

  res.json(listUserSummaries());
});

analyticsRouter.get('/analytics/users/:id/events', (req, res) => {
  if (requireAnalyticsViewer(req, res) === null) return;

  res.json(getUserEvents(decodeId(req.params.id ?? '')));
});

analyticsRouter.get('/analytics/funnel', (req, res) => {
  if (requireAnalyticsViewer(req, res) === null) return;

  res.json(buildTicketFunnel(eventsByUserId));
});
