import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ServerMessage, ServerMessageHandler } from '../../types';
import { configureApi, resetApi } from '../configure';
import { subscribeToServerMessages } from '../stream';

import {
  createMessageSourceHarness,
  type MessageSourceHarness,
} from './messageSourceHarness';

const FLAGS_MESSAGE: ServerMessage = {
  type: 'flags',
  data: '{"isNeonCardsEnabled":true}',
};

describe('subscribeToServerMessages', () => {
  let harness: MessageSourceHarness;
  let subscriptions: Array<() => void>;

  const subscribe = (onMessage: ServerMessageHandler): (() => void) => {
    const unsubscribe = subscribeToServerMessages(onMessage);

    subscriptions.push(unsubscribe);

    return unsubscribe;
  };

  const subscribeToEvents = (): void => {
    configureApi({
      messagesPath: '/api/messages',
      eventTypes: ['flags', 'alerts'],
    });
  };

  beforeEach(() => {
    resetApi();
    harness = createMessageSourceHarness();
    subscriptions = [];
    configureApi({ createMessageSource: harness.createMessageSource });
  });

  afterEach(() => {
    subscriptions.reverse().forEach((unsubscribe) => unsubscribe());
    resetApi();
  });

  it('is an inert no-op while the messages path is empty', () => {
    const onMessage = vi.fn();
    const unsubscribe = subscribe(onMessage);
    expect(harness.sources).toHaveLength(0);
    expect(() => unsubscribe()).not.toThrow();
  });

  it('opens one shared source with the resolved URL', () => {
    configureApi({
      baseUrl: 'https://backend.example.test',
      messagesPath: '/api/messages',
      eventTypes: ['flags', 'alerts'],
    });

    const unsubscribeFirst = subscribe(vi.fn());
    subscribe(vi.fn());

    expect(harness.sources).toHaveLength(1);
    expect(harness.last().url).toBe(
      'https://backend.example.test/api/messages',
    );
    expect(harness.last().eventTypes).toEqual(['flags', 'alerts']);
    expect(harness.last().listenerCount()).toBe(1);

    unsubscribeFirst();
    expect(harness.last().isClosed()).toBe(false);
  });

  it('forwards the raw envelope to every subscriber', () => {
    subscribeToEvents();

    const first = vi.fn();
    const second = vi.fn();

    subscribe(first);
    subscribe(second);
    harness.last().emit(FLAGS_MESSAGE);

    expect(first).toHaveBeenCalledOnce();
    expect(first).toHaveBeenCalledWith(FLAGS_MESSAGE);
    expect(second).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledWith(FLAGS_MESSAGE);
  });

  it('stops forwarding to an unsubscribed listener', () => {
    subscribeToEvents();

    const removed = vi.fn();
    const kept = vi.fn();
    const unsubscribe = subscribe(removed);

    subscribe(kept);
    unsubscribe();
    harness.last().emit(FLAGS_MESSAGE);

    expect(removed).not.toHaveBeenCalled();
    expect(kept).toHaveBeenCalledOnce();
    expect(kept).toHaveBeenCalledWith(FLAGS_MESSAGE);
  });

  it('closes the source and reopens a fresh one after the last listener', () => {
    subscribeToEvents();

    const unsubscribe = subscribe(vi.fn());

    unsubscribe();
    expect(harness.last().isClosed()).toBe(true);

    subscribe(vi.fn());
    expect(harness.sources).toHaveLength(2);
    expect(harness.last().isClosed()).toBe(false);
  });
});
