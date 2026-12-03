import type {
  CreateFeatureFlagEventSource,
  FeatureFlagEventSource,
} from '../../types';

type Listener = (event: { data: string }) => void;

export type HarnessSource = {
  url: string;
  isClosed: () => boolean;
  emit: (flags: unknown) => void;
  emitRaw: (data: string) => void;
};

export type EventSourceHarness = {
  sources: HarnessSource[];
  createEventSource: CreateFeatureFlagEventSource;
  last: () => HarnessSource;
};

/**
 * A fake EventSource factory: every created source records its URL, can push
 * a `flags` event (a JSON flag map or a raw payload) and reports whether the
 * core closed it. No socket is involved.
 */
export const createEventSourceHarness = (): EventSourceHarness => {
  const sources: HarnessSource[] = [];

  const createEventSource: CreateFeatureFlagEventSource = (url) => {
    const listeners = new Set<Listener>();
    let closed = false;

    sources.push({
      url,
      isClosed: () => closed,
      emit: (flags) => {
        const data = JSON.stringify(flags);

        listeners.forEach((listener) => listener({ data }));
      },
      emitRaw: (data) => {
        listeners.forEach((listener) => listener({ data }));
      },
    });

    return {
      addEventListener: (_type, listener) => listeners.add(listener),
      close: () => {
        closed = true;
      },
    } satisfies FeatureFlagEventSource;
  };

  return {
    sources,
    createEventSource,
    last: () => {
      const source = sources.at(-1);

      if (source === undefined) {
        throw new Error('No EventSource has been created yet.');
      }

      return source;
    },
  };
};
