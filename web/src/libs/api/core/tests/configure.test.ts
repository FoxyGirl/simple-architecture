import { afterEach, describe, expect, it } from 'vitest';

import {
  DEFAULT_API_BASE_URL,
  configureApi,
  getApiConfig,
  resetApi,
} from '../configure';

import { createMessageSourceHarness } from './messageSourceHarness';

describe('api client configuration', () => {
  afterEach(resetApi);

  it('defaults to same-origin requests and an inert push channel', () => {
    const config = getApiConfig();

    expect(config.baseUrl).toBe('');
    expect(config.baseUrl).toBe(DEFAULT_API_BASE_URL);
    expect(config.messagesPath).toBe('');
    expect(config.eventTypes).toEqual(['message']);
    expect(config.createMessageSource).toBeTypeOf('function');
  });

  it('overrides the base URL, then reset restores the default', () => {
    configureApi({ baseUrl: 'http://api.test' });

    expect(getApiConfig().baseUrl).toBe('http://api.test');

    resetApi();

    expect(getApiConfig().baseUrl).toBe(DEFAULT_API_BASE_URL);
  });

  it('overrides the stream configuration, then reset restores it', () => {
    const harness = createMessageSourceHarness();

    configureApi({
      messagesPath: '/api/messages',
      eventTypes: ['flags'],
      createMessageSource: harness.createMessageSource,
    });

    expect(getApiConfig()).toMatchObject({
      messagesPath: '/api/messages',
      eventTypes: ['flags'],
      createMessageSource: harness.createMessageSource,
    });

    resetApi();

    expect(getApiConfig().messagesPath).toBe('');
    expect(getApiConfig().eventTypes).toEqual(['message']);
    expect(getApiConfig().createMessageSource).not.toBe(
      harness.createMessageSource,
    );
  });

  it('keeps the stream configuration when only the base URL changes', () => {
    const harness = createMessageSourceHarness();

    configureApi({
      eventTypes: ['flags'],
      createMessageSource: harness.createMessageSource,
    });
    configureApi({ baseUrl: 'https://backend.example.test' });

    const config = getApiConfig();

    expect(config.baseUrl).toBe('https://backend.example.test');
    expect(config.eventTypes).toEqual(['flags']);
    expect(config.createMessageSource).toBe(harness.createMessageSource);
  });
});
