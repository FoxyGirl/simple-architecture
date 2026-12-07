import { vi } from 'vitest';

type Listener = () => void;

type MediaQueryListStub = {
  matches: boolean;
  listeners: Set<Listener>;
};

/**
 * Replaces `window.matchMedia` with a per-query stub. Unlike the adapter
 * harness it is not React-aware: `setMatches` notifies listeners directly.
 */
export const stubMatchMedia = (matchesByQuery: Record<string, boolean>) => {
  const lists = new Map<string, MediaQueryListStub>();

  const listFor = (query: string): MediaQueryListStub => {
    let list = lists.get(query);

    if (list === undefined) {
      list = { matches: matchesByQuery[query] ?? false, listeners: new Set() };
      lists.set(query, list);
    }

    return list;
  };

  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => {
      const list = listFor(query);

      return {
        media: query,
        get matches() {
          return list.matches;
        },
        addEventListener: (_type: string, listener: Listener) => {
          list.listeners.add(listener);
        },
        removeEventListener: (_type: string, listener: Listener) => {
          list.listeners.delete(listener);
        },
      };
    }),
  );

  return {
    listenerCount: (query: string) => listFor(query).listeners.size,
    setMatches: (query: string, matches: boolean) => {
      const list = listFor(query);

      list.matches = matches;
      list.listeners.forEach((listener) => listener());
    },
  };
};
