import { Router } from 'express';

import { requireAdmin } from './admin';
import { addFlag, getAllFlags, getFlag, hasFlag } from './storage';

/**
 * Feature-flag routes (PRD 011). Mounted under `/api` by `app.ts`, so they
 * answer `GET /api/feature-flags` with the full flag object,
 * `GET /api/feature-flags/:name` with one flag as a single-key object — 404
 * `{ error }` for a name that does not exist — and `POST /api/feature-flags`
 * adding a new flag from a `{ name, value }` body, 409 `{ error }` for a name
 * that already exists. Both reads are public (no session cookie required);
 * the POST requires an admin session (the `ADMIN_EMAILS` allowlist) and
 * answers the updated full flag object. Everything is served from the
 * in-memory storage, never from TVmaze. `PATCH` and `DELETE` arrive in the
 * next phase of the plan.
 */
export const featureFlagsRouter = Router();

featureFlagsRouter.get('/feature-flags', (_req, res) => {
  res.json(getAllFlags());
});

featureFlagsRouter.get('/feature-flags/:name', (req, res) => {
  const name = req.params.name ?? '';
  const value = getFlag(name);

  if (value === undefined) {
    res.status(404).json({ error: `Unknown feature flag "${name}"` });
    return;
  }

  res.json({ [name]: value });
});

// Recorded decision: the accepted add body is validated by identity — a
// non-empty string `name` and a boolean `value` (the favorites show-snapshot
// validation pattern).
const isFlagBody = (
  body: unknown,
): body is { name: string; value: boolean } => {
  if (typeof body !== 'object' || body === null) return false;

  const candidate = body as { name?: unknown; value?: unknown };

  return (
    typeof candidate.name === 'string' &&
    candidate.name !== '' &&
    typeof candidate.value === 'boolean'
  );
};

featureFlagsRouter.post('/feature-flags', (req, res) => {
  const admin = requireAdmin(req, res);

  if (admin === null) return;

  const body: unknown = req.body;

  if (!isFlagBody(body)) {
    res.status(400).json({
      error: 'Request body must carry a non-empty "name" and a boolean "value"',
    });
    return;
  }

  if (hasFlag(body.name)) {
    res.status(409).json({
      error: `Feature flag "${body.name}" already exists`,
    });
    return;
  }

  addFlag(body.name, body.value);
  res.json(getAllFlags());
});
