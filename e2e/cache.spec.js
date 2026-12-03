import { test, expect } from '@playwright/test';

// Cache spec. All specs share one stub and one backend process, and the
// other specs already use "office" and "mystery", so this spec searches
// its own queries: unknown to the fixture table they serve the default
// shows ("Mystery Machine") from independent counter keys. The counters
// are asserted as deltas, matching the other specs' warm-restart safety.
const upstreamHits = async (request, query) => {
  const response = await request.get('http://localhost:3002/__hits');
  const hits = await response.json();
  return hits[query] ?? 0;
};

const searchInput = (page) =>
  page.getByRole('textbox', { name: 'Search for TV shows' });

const defaultResults = (page) =>
  page.getByRole('heading', { name: 'Mystery Machine' });

test('a repeated identical search is served from the backend cache', async ({
  page,
  request,
}, testInfo) => {
  // A retry restarts the test against the same backend process, whose cache
  // can already hold the first attempt's queries: every attempt searches its
  // own query keys, so the cold-cache premise holds on retries too.
  const query = `breaking-${testInfo.retry}`;
  const other = `lost-${testInfo.retry}`;

  const hitsBefore = await upstreamHits(request, query);

  // First search: the cache is empty -> exactly one upstream request.
  await page.goto('/');
  await searchInput(page).fill(query);
  await expect(defaultResults(page)).toBeVisible();
  expect(await upstreamHits(request, query)).toBe(hitsBefore + 1);

  // The same search on a reloaded page: served from the backend cache,
  // so the upstream counter does not move.
  await page.reload();
  await searchInput(page).fill(query);
  await expect(defaultResults(page)).toBeVisible();
  expect(await upstreamHits(request, query)).toBe(hitsBefore + 1);

  // A different query is cached independently -> its own upstream hit,
  // while the first query stays at one.
  const otherBefore = await upstreamHits(request, other);
  await searchInput(page).fill(other);
  await expect
    .poll(() => upstreamHits(request, other), { timeout: 15000 })
    .toBe(otherBefore + 1);
  expect(await upstreamHits(request, query)).toBe(hitsBefore + 1);
});
