import { act } from '@testing-library/react';
import { vi } from 'vitest';

type Listener = () => void;

type MediaQueryListStub = {
  matches: boolean;
  listeners: Set<Listener>;
};

/**
 * Replaces `window.matchMedia` with a per-query stub whose `matches` values
 * can be flipped during a test through the returned `setMatches`.
 */
export const stubViewport = (matchesByQuery: Record<string, boolean>) => {
  const lists = new Map<string, MediaQueryListStub>();

  const listFor = (query: string): MediaQueryListStub => {
    let list = lists.get(query);

    if (list === undefined) {
      list = { matches: matchesByQuery[query] ?? false, listeners: new Set() };
      lists.set(query, list);
    }

    return list;
  };

  const matchMedia = vi.fn((query: string) => {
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
  });

  vi.stubGlobal('matchMedia', matchMedia);

  const setMatches = (query: string, matches: boolean) => {
    const list = listFor(query);

    list.matches = matches;

    act(() => {
      list.listeners.forEach((listener) => listener());
    });
  };

  return {
    listenerCount: (query: string) => listFor(query).listeners.size,
    matchMedia,
    setMatches,
  };
};
