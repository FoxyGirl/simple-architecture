import type {
  CreateServerMessageSource,
  ServerMessage,
  ServerMessageHandler,
  ServerMessageSource,
} from '../../types';

export type HarnessSource = {
  url: string;
  eventTypes: string[];
  isClosed: () => boolean;
  listenerCount: () => number;
  emit: (message: ServerMessage) => void;
};

export type MessageSourceHarness = {
  sources: HarnessSource[];
  createMessageSource: CreateServerMessageSource;
  last: () => HarnessSource;
};

/**
 * A fake ServerMessageSource factory: every creation records its URL and event
 * types, can push a normalized message and reports whether the stream closed
 * it. No socket is involved.
 */
export const createMessageSourceHarness = (): MessageSourceHarness => {
  const sources: HarnessSource[] = [];

  const createMessageSource: CreateServerMessageSource = ({
    url,
    eventTypes,
  }) => {
    const listeners = new Set<ServerMessageHandler>();
    let closed = false;

    sources.push({
      url,
      eventTypes: [...eventTypes],
      isClosed: () => closed,
      listenerCount: () => listeners.size,
      emit: (message) => {
        listeners.forEach((listener) => listener(message));
      },
    });

    const source: ServerMessageSource = {
      subscribe: (onMessage) => {
        listeners.add(onMessage);

        return () => {
          listeners.delete(onMessage);
        };
      },
      close: () => {
        closed = true;
        listeners.clear();
      },
    };

    return source;
  };

  return {
    sources,
    createMessageSource,
    last: () => {
      const source = sources.at(-1);

      if (source === undefined) {
        throw new Error('No ServerMessageSource has been created yet.');
      }

      return source;
    },
  };
};
