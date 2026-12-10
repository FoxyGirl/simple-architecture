import type { ServerMessageHandler, ServerMessageSource } from '../types';

import { getApiConfig } from './configure';
import { buildApiUrl } from './request';

type ActiveStream = {
  source: ServerMessageSource;
  listeners: Set<ServerMessageHandler>;
  unsubscribeFromSource: () => void;
};

let activeStream: ActiveStream | null = null;

const closeStream = (stream: ActiveStream): void => {
  stream.unsubscribeFromSource();
  stream.source.close();
  activeStream = null;
};

/**
 * Subscribes `onMessage` to the shared server push stream and returns the
 * unsubscribe. The first subscriber creates the configured source and opens
 * the connection; the last unsubscribe closes it, and a later subscribe opens
 * a fresh source. With the default empty `messagesPath` the subscription is
 * an inert no-op: no source is created and a socket is never opened.
 * Reconnection stays the source's job — the SSE source inherits the browser's
 * auto-reconnect and the server's snapshot on connect self-heals state.
 */
export const subscribeToServerMessages = (
  onMessage: ServerMessageHandler,
): (() => void) => {
  const { messagesPath, eventTypes, createMessageSource } = getApiConfig();

  if (messagesPath === '') return () => {};

  if (activeStream === null) {
    const source = createMessageSource({
      url: buildApiUrl(messagesPath),
      eventTypes,
    });
    const listeners = new Set<ServerMessageHandler>();
    const unsubscribeFromSource = source.subscribe((message) => {
      listeners.forEach((listener) => listener(message));
    });

    activeStream = { source, listeners, unsubscribeFromSource };
  }

  const stream = activeStream;
  stream.listeners.add(onMessage);

  return () => {
    stream.listeners.delete(onMessage);

    if (stream.listeners.size === 0 && activeStream === stream) {
      closeStream(stream);
    }
  };
};
