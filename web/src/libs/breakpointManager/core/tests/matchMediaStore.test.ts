import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { stubMatchMedia } from './matchMediaHarness';

type StoreModule = typeof import('../matchMediaStore');

const DESKTOP = '(min-width: 1024px)';
const MOBILE = '(max-width: 767px)';

let store: StoreModule;
let viewport: ReturnType<typeof stubMatchMedia>;

beforeEach(async () => {
  vi.resetModules();
  viewport = stubMatchMedia({ [DESKTOP]: false, [MOBILE]: true });
  store = await import('../matchMediaStore');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('match media store', () => {
  it('attaches one change listener for the first subscriber', () => {
    store.subscribeToQuery(DESKTOP, vi.fn());

    expect(viewport.listenerCount(DESKTOP)).toBe(1);
  });

  it('reuses the listener for later subscribers of the same query', () => {
    store.subscribeToQuery(DESKTOP, vi.fn());
    store.subscribeToQuery(DESKTOP, vi.fn());
    store.subscribeToQuery(DESKTOP, vi.fn());

    expect(viewport.listenerCount(DESKTOP)).toBe(1);
  });

  it('notifies every subscriber when the query flips', () => {
    const first = vi.fn();
    const second = vi.fn();

    store.subscribeToQuery(DESKTOP, first);
    store.subscribeToQuery(DESKTOP, second);
    viewport.setMatches(DESKTOP, true);

    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });

  it('removes only the unsubscribed listener', () => {
    const first = vi.fn();
    const second = vi.fn();

    const unsubscribeFirst = store.subscribeToQuery(DESKTOP, first);
    store.subscribeToQuery(DESKTOP, second);

    unsubscribeFirst();
    viewport.setMatches(DESKTOP, true);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });

  it('detaches the listener when the last subscriber leaves', () => {
    const unsubscribe = store.subscribeToQuery(DESKTOP, vi.fn());

    unsubscribe();

    expect(viewport.listenerCount(DESKTOP)).toBe(0);

    store.subscribeToQuery(DESKTOP, vi.fn());

    expect(viewport.listenerCount(DESKTOP)).toBe(1);
  });

  it('keeps the queries isolated from each other', () => {
    const desktop = vi.fn();
    const mobile = vi.fn();

    store.subscribeToQuery(DESKTOP, desktop);
    store.subscribeToQuery(MOBILE, mobile);

    viewport.setMatches(MOBILE, false);

    expect(desktop).not.toHaveBeenCalled();
    expect(mobile).toHaveBeenCalledOnce();
    expect(viewport.listenerCount(DESKTOP)).toBe(1);
    expect(viewport.listenerCount(MOBILE)).toBe(1);
  });
});
