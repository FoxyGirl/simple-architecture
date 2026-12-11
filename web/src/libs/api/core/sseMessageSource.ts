import type {
  CreateServerMessageSource,
  ServerMessageHandler,
  ServerMessageSource,
} from '../types';

const noopSource = (): ServerMessageSource => ({
  subscribe: () => () => {},
  close: () => {},
});

/**
 * The default push transport: the browser's auto-reconnecting `EventSource`.
 * Every configured `eventTypes` entry is forwarded as `{ type, data }` with
 * the raw payload string — this module is the only SSE-aware place in the
 * library. Outside a browser (happy-dom, SSR) the constructor is absent, so
 * the factory returns a no-op source and subscribing never crashes.
 */
export const createSseMessageSource: CreateServerMessageSource = ({
  url,
  eventTypes,
}) => {
  if (typeof EventSource === 'undefined') return noopSource();

  const source = new EventSource(url);
  const listeners = new Set<ServerMessageHandler>();

  for (const type of eventTypes) {
    source.addEventListener(type, (event) => {
      const data = (event as MessageEvent<string>).data;

      listeners.forEach((listener) => listener({ type, data }));
    });
  }

  return {
    subscribe: (onMessage) => {
      listeners.add(onMessage);

      return () => {
        listeners.delete(onMessage);
      };
    },
    close: () => {
      listeners.clear();
      source.close();
    },
  };
};
