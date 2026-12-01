import { Router } from 'express';

import { requireAdmin, requireSession } from './admin';
import {
  addFlag,
  getAllFlags,
  getFlag,
  hasFlag,
  removeFlag,
  setFlag,
} from './storage';
import { isFlagBody, isValueBody } from './validation';

/**
 * Feature-flag routes (PRD 011). Mounted under `/api` by `app.ts`, so they
 * answer `GET /api/feature-flags` with the full flag object,
 * `GET /api/feature-flags/:name` with one flag as a single-key object — 404
 * `{ error }` for a name that does not exist — and the three guarded writes:
 * `POST /api/feature-flags` adds a flag from a `{ name, value }` body, 409
 * `{ error }` for an existing name, and `DELETE /api/feature-flags/:name`
 * removes one — both admin-only (the `ADMIN_EMAILS` allowlist) and 404
 * `{ error }` for unknown names — while `PATCH /api/feature-flags/:name`
 * sets an existing flag from a `{ value }` body for any signed-in user, 404
 * for unknown names. The reads are public (no session cookie required);
 * every successful write answers the updated full flag object. Everything
 * is served from the in-memory storage, never from TVmaze.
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

featureFlagsRouter.patch('/feature-flags/:name', (req, res) => {
  const email = requireSession(req, res);

  if (email === null) return;

  const name = req.params.name ?? '';
  const body: unknown = req.body;

  if (!isValueBody(body)) {
    res
      .status(400)
      .json({ error: 'Request body must carry a boolean "value"' });
    return;
  }

  if (!setFlag(name, body.value)) {
    res.status(404).json({ error: `Unknown feature flag "${name}"` });
    return;
  }

  res.json(getAllFlags());
});

featureFlagsRouter.delete('/feature-flags/:name', (req, res) => {
  const admin = requireAdmin(req, res);

  if (admin === null) return;

  const name = req.params.name ?? '';

  if (!removeFlag(name)) {
    res.status(404).json({ error: `Unknown feature flag "${name}"` });
    return;
  }

  res.json(getAllFlags());
});
