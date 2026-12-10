import type {
  CreateServerMessageSource,
  ServerMessage,
  ServerMessageHandler,
} from '~/libs/api';

export type FakeServerMessageSource = {
  url: string;
  eventTypes: string[];
  isClosed: () => boolean;
  listenerCount: () => number;
  emit: (message: ServerMessage) => void;
};

export type ServerMessageHarness = {
  sources: FakeServerMessageSource[];
  createMessageSource: CreateServerMessageSource;
  last: () => FakeServerMessageSource;
};

/**
 * The api configuration seam's fake transport: records every created source,
 * forwards emitted server messages and reports closes. No socket is involved.
 */
export const createServerMessageHarness = (): ServerMessageHarness => {
  const sources: FakeServerMessageSource[] = [];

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

    return {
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
