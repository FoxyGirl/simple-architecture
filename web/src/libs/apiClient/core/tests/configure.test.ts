import { afterEach, describe, expect, it } from 'vitest';

import {
  DEFAULT_API_CLIENT_BASE_URL,
  configureApiClient,
  getApiClientConfig,
  resetApiClient,
} from '../configure';

describe('api client configuration', () => {
  afterEach(resetApiClient);

  it('defaults to an empty same-origin base URL', () => {
    expect(getApiClientConfig().baseUrl).toBe('');
    expect(getApiClientConfig().baseUrl).toBe(DEFAULT_API_CLIENT_BASE_URL);
  });

  it('overrides the base URL, then reset restores the default', () => {
    configureApiClient({ baseUrl: 'http://api.test' });

    expect(getApiClientConfig().baseUrl).toBe('http://api.test');

    resetApiClient();

    expect(getApiClientConfig().baseUrl).toBe(DEFAULT_API_CLIENT_BASE_URL);
  });
});
