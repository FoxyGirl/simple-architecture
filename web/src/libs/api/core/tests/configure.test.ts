import { afterEach, describe, expect, it } from 'vitest';

import {
  DEFAULT_API_BASE_URL,
  configureApi,
  getApiConfig,
  resetApi,
} from '../configure';

describe('api client configuration', () => {
  afterEach(resetApi);

  it('defaults to an empty same-origin base URL', () => {
    expect(getApiConfig().baseUrl).toBe('');
    expect(getApiConfig().baseUrl).toBe(DEFAULT_API_BASE_URL);
  });

  it('overrides the base URL, then reset restores the default', () => {
    configureApi({ baseUrl: 'http://api.test' });

    expect(getApiConfig().baseUrl).toBe('http://api.test');

    resetApi();

    expect(getApiConfig().baseUrl).toBe(DEFAULT_API_BASE_URL);
  });
});
