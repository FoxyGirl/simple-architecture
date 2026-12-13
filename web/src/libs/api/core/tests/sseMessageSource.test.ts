import { afterEach, describe, expect, it, vi } from 'vitest';

import { createSseMessageSource } from '../sseMessageSource';

import {
  FakeEventSource,
  lastEventSource,
  resetFakeEventSources,
} from './sseMessageSourceHarness';

describe('createSseMessageSource', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    resetFakeEventSources();
  });

  it('forwards every configured event type as a raw message', () => {
    vi.stubGlobal('EventSource', FakeEventSource);

    const source = createSseMessageSource({
      url: '/api/messages',
      eventTypes: ['flags', 'alerts'],
    });
    const onMessage = vi.fn();

    source.subscribe(onMessage);

    const eventSource = lastEventSource();

    expect(eventSource.url).toBe('/api/messages');

    eventSource.emit('flags', '{"isNeonCardsEnabled":true}');
    eventSource.emit('alerts', 'raw payload');

    expect(onMessage.mock.calls).toEqual([
      [{ type: 'flags', data: '{"isNeonCardsEnabled":true}' }],
      [{ type: 'alerts', data: 'raw payload' }],
    ]);
  });

  it('ignores event types outside the configured list', () => {
    vi.stubGlobal('EventSource', FakeEventSource);

    const source = createSseMessageSource({
      url: '/api/messages',
      eventTypes: ['flags'],
    });
    const onMessage = vi.fn();

    source.subscribe(onMessage);
    lastEventSource().emit('alerts', 'raw payload');

    expect(onMessage).not.toHaveBeenCalled();
  });

  it('stops forwarding after unsubscribe', () => {
    vi.stubGlobal('EventSource', FakeEventSource);

    const source = createSseMessageSource({
      url: '/api/messages',
      eventTypes: ['flags'],
    });
    const onMessage = vi.fn();
    const unsubscribe = source.subscribe(onMessage);

    unsubscribe();
    lastEventSource().emit('flags', '{}');

    expect(onMessage).not.toHaveBeenCalled();
  });

  it('closes the EventSource and stops forwarding', () => {
    vi.stubGlobal('EventSource', FakeEventSource);

    const source = createSseMessageSource({
      url: '/api/messages',
      eventTypes: ['flags'],
    });
    const onMessage = vi.fn();

    source.subscribe(onMessage);
    source.close();

    expect(lastEventSource().closed).toBe(true);
    lastEventSource().emit('flags', '{}');
    expect(onMessage).not.toHaveBeenCalled();
  });

  it('degrades to a no-op without a global EventSource', () => {
    vi.stubGlobal('EventSource', undefined);

    const source = createSseMessageSource({
      url: '/api/messages',
      eventTypes: ['flags'],
    });
    const onMessage = vi.fn();

    expect(() => {
      const unsubscribe = source.subscribe(onMessage);

      unsubscribe();
      source.close();
    }).not.toThrow();
    expect(onMessage).not.toHaveBeenCalled();
  });
});
