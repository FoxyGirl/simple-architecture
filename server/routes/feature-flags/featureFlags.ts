import { Router } from 'express';

import { getAllFlags } from './storage';

/**
 * Feature-flag routes (PRD 011). Mounted under `/api` by `app.ts`, so they
 * answer `GET /api/feature-flags` with the full flag object. The read is
 * public — no session cookie required — and is served from the in-memory
 * storage, never from TVmaze. The public single-flag read and the
 * admin-guarded write endpoints arrive in the later phases of the plan.
 */
export const featureFlagsRouter = Router();

featureFlagsRouter.get('/feature-flags', (_req, res) => {
  res.json(getAllFlags());
});
