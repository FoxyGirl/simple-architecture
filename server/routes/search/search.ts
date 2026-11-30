import { Router, type Response } from 'express';

import { getCachedShows } from '@server/cache';
import { buildSearchPage, collectGenres } from './shows';

/**
 * The show-search routes. Mounted under `/api` by `app.ts`, so they answer
 * `GET /api/search?q=&genre=&page=` and `GET /api/search/genres?q=`.
 */
export const searchRouter = Router();

const readQuery = (value: unknown): string =>
  typeof value === 'string' ? value : '';

// Both routes fail identically when the cached TVmaze lookup throws.
const failUpstream = (res: Response, error: unknown): void => {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`TVmaze upstream failed: ${reason}`);
  res.status(502).json({ error: `TVmaze request failed: ${reason}` });
};

searchRouter.get('/search', async (req, res) => {
  const query = readQuery(req.query.q);

  if (query === '') {
    res.status(400).json({ error: 'Query parameter "q" is required' });
    return;
  }

  // genre and page are advisory: an absent or unparseable value falls back
  // to "no filter" and page 1, and the page is clamped into the filtered
  // result's [1, pageCount] range by buildSearchPage.
  const genre = readQuery(req.query.genre);
  const requested = Number.parseInt(
    typeof req.query.page === 'string' ? req.query.page : '',
    10,
  );

  try {
    const shows = await getCachedShows(query);
    const page = Number.isNaN(requested) ? 1 : requested;

    res.json(buildSearchPage(shows, genre, page));
  } catch (error) {
    failUpstream(res, error);
  }
});

/**
 * `GET /api/search/genres` — the genre list of a query's unfiltered result
 * set. Genres depend only on `q`, so the UI fetches them once per debounced
 * search instead of receiving them with every genre/page selection. The
 * lookup shares the 5-minute search cache: a warmed query never re-hits
 * TVmaze.
 */
searchRouter.get('/search/genres', async (req, res) => {
  const query = readQuery(req.query.q);

  if (query === '') {
    res.status(400).json({ error: 'Query parameter "q" is required' });
    return;
  }

  try {
    const shows = await getCachedShows(query);

    res.json({ genres: collectGenres(shows) });
  } catch (error) {
    failUpstream(res, error);
  }
});
