import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  flushFrame,
  loadSubscribeModule,
  resizeCalls,
  type SubscribeModule,
} from './subscribeHarness';

let subscribeModule: SubscribeModule;
let unsubscribers: Array<() => void>;

beforeEach(async () => {
  subscribeModule = await loadSubscribeModule();
  unsubscribers = [];
});

afterEach(() => {
  unsubscribers.splice(0).forEach((unsubscribe) => unsubscribe());
  vi.restoreAllMocks();
});

const subscribe = (callback: () => void = vi.fn()) => {
  const unsubscribe = subscribeModule.subscribe(callback);
  unsubscribers.push(unsubscribe);

  return { callback, unsubscribe };
};

describe('resize subscription registry', () => {
  it('attaches a single resize listener for the first subscriber', () => {
    const addListener = vi.spyOn(window, 'addEventListener');

    subscribe();

    expect(resizeCalls(addListener.mock.calls)).toHaveLength(1);
  });

  it('reuses the listener for later subscribers', () => {
    const addListener = vi.spyOn(window, 'addEventListener');

    subscribe();
    subscribe();
    subscribe();

    expect(resizeCalls(addListener.mock.calls)).toHaveLength(1);
  });

  it('detaches the window listener when the last subscriber leaves', async () => {
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const first = subscribe();
    const second = subscribe();

    first.unsubscribe();
    expect(resizeCalls(removeListener.mock.calls)).toHaveLength(0);

    second.unsubscribe();
    expect(resizeCalls(removeListener.mock.calls)).toHaveLength(1);

    window.dispatchEvent(new Event('resize'));
    await flushFrame();

    expect(first.callback).not.toHaveBeenCalled();
    expect(second.callback).not.toHaveBeenCalled();
  });

  it('attaches the listener again after every subscriber left', () => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const first = subscribe();

    first.unsubscribe();
    subscribe();

    expect(resizeCalls(addListener.mock.calls)).toHaveLength(2);
  });

  it('tolerates unsubscribing twice', async () => {
    const { callback, unsubscribe } = subscribe();

    unsubscribe();
    expect(() => unsubscribe()).not.toThrow();

    window.dispatchEvent(new Event('resize'));
    await flushFrame();

    expect(callback).not.toHaveBeenCalled();
  });
});
