import request from 'supertest';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';

import { createApp } from '@server/app';
import { cache } from '@server/cache';

const jsonResponse = (body: unknown) => new Response(JSON.stringify(body));

const result = (id: number, name: string, genres: string[], score: number) => ({
  score,
  show: { id, name, genres },
});

// The genre list describes the unfiltered result set: duplicates collapse
// and the order is alphabetical.
const searchFixture = [
  result(11, 'Drama A', ['Drama', 'Crime'], 9),
  result(12, 'Comedy B', ['Comedy'], 8),
  result(13, 'Drama C', ['Drama'], 7),
  result(14, 'Romance D', ['Comedy', 'Romance'], 6),
];
const ALL_PRESENT = ['Comedy', 'Crime', 'Drama', 'Romance'];

describe('GET /api/search/genres', () => {
  let mockedFetch: Mock;

  beforeEach(() => {
    for (const key of Object.keys(cache)) delete cache[key];
    mockedFetch = vi.fn().mockResolvedValue(jsonResponse(searchFixture));
    vi.stubGlobal('fetch', mockedFetch);
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const get = (path: string) => request(createApp()).get(path);

  it('returns the sorted, deduplicated genres of the unfiltered set', async () => {
    const response = await get('/api/search/genres?q=shows');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ genres: ALL_PRESENT });
  });

  it('shares the search cache: a warmed query issues no second fetch', async () => {
    await get('/api/search?q=shows');
    const response = await get('/api/search/genres?q=shows');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ genres: ALL_PRESENT });
    expect(mockedFetch).toHaveBeenCalledTimes(1);
  });

  it('returns 400 with an error JSON when q is missing', async () => {
    const response = await get('/api/search/genres');

    expect(response.status).toBe(400);
    expect(typeof response.body.error).toBe('string');
    expect(mockedFetch).not.toHaveBeenCalled();
  });

  it('returns 502 with an error JSON when the upstream fails', async () => {
    mockedFetch.mockRejectedValue(new TypeError('fetch failed'));

    const response = await get('/api/search/genres?q=shows');

    expect(response.status).toBe(502);
    expect(response.body.error).toContain('TVmaze request failed');
  });
});
