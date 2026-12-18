import { Router } from 'express';

import { getCinemas, getSeatMap } from './catalog';

/**
 * Cinema catalog routes (PRD 017). Mounted under `/api` by `app.ts`, so they
 * answer `GET /api/cinemas` with the hardcoded hall list (each hall carrying
 * its showtimes) and `GET /api/cinemas/:hallId/seats` with that hall's full
 * seat map including the hardcoded occupied flags — 404 `{ error }` for an
 * unknown hall. The catalog is public reference data: no session required.
 */
export const cinemasRouter = Router();

cinemasRouter.get('/cinemas', (_req, res) => {
  res.json({ cinemas: getCinemas() });
});

cinemasRouter.get('/cinemas/:hallId/seats', (req, res) => {
  const seatMap = getSeatMap(req.params.hallId);

  if (!seatMap) {
    res.status(404).json({ error: 'Unknown hall' });
    return;
  }

  res.json(seatMap);
});
