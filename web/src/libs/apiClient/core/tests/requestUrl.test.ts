import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { configureApiClient, resetApiClient } from '../configure';
import { requestJson } from '../request';

const fetchResponse = (body: unknown) => ({
  ok: true,
  status: 200,
  json: async () => body,
});

describe('api requestJson URL resolution', () => {
  let mockedFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockedFetch = vi.fn();
    vi.stubGlobal('fetch', mockedFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetApiClient();
  });

  it('fetches the path resolved into the same-origin request URL', async () => {
    mockedFetch.mockResolvedValue(fetchResponse({}));

    await requestJson('/api/search');

    expect(mockedFetch.mock.calls[0]?.[0]).toBe('/api/search');
  });

  it('appends the form-urlencoded params option to the resolved URL', async () => {
    mockedFetch.mockResolvedValue(fetchResponse({}));

    await requestJson('/api/search', {
      params: [
        ['q', 'the office'],
        ['page', 2],
      ],
    });

    expect(mockedFetch.mock.calls[0]?.[0]).toBe(
      '/api/search?q=the+office&page=2',
    );
  });

  it('prefixes the configured base URL', async () => {
    configureApiClient({ baseUrl: 'https://backend.example.test' });
    mockedFetch.mockResolvedValue(fetchResponse({}));

    await requestJson('/api/favorites/count');

    expect(mockedFetch.mock.calls[0]?.[0]).toBe(
      'https://backend.example.test/api/favorites/count',
    );
  });
});
