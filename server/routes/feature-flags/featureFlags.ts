import { Router } from 'express';

import { getAllFlags, getFlag } from './storage';

/**
 * Feature-flag routes (PRD 011). Mounted under `/api` by `app.ts`, so they
 * answer `GET /api/feature-flags` with the full flag object and
 * `GET /api/feature-flags/:name` with one flag as a single-key object — 404
 * `{ error }` for a name that does not exist. Both reads are public (no
 * session cookie required) and are served from the in-memory storage, never
 * from TVmaze. The admin-guarded write endpoints arrive in the later phases
 * of the plan.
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
