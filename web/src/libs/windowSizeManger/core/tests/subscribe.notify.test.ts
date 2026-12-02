import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  flushFrame,
  loadSubscribeModule,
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

describe('resize notifications', () => {
  it('notifies every subscriber once per resize, in subscription order', async () => {
    const order: string[] = [];

    subscribe(() => order.push('first'));
    subscribe(() => order.push('second'));
    subscribe(() => order.push('third'));

    window.dispatchEvent(new Event('resize'));
    await flushFrame();

    expect(order).toEqual(['first', 'second', 'third']);
  });

  it('removes only the unsubscribed callback', async () => {
    const first = subscribe();
    const second = subscribe();

    first.unsubscribe();
    window.dispatchEvent(new Event('resize'));
    await flushFrame();

    expect(first.callback).not.toHaveBeenCalled();
    expect(second.callback).toHaveBeenCalledOnce();
  });

  it('coalesces several resize events into a single notification', async () => {
    const callback = vi.fn();
    subscribe(callback);

    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));

    await flushFrame();

    expect(callback).toHaveBeenCalledOnce();
  });

  it('cancels the pending frame when the last subscriber leaves', async () => {
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame');
    const { callback, unsubscribe } = subscribe();

    window.dispatchEvent(new Event('resize'));
    unsubscribe();

    expect(cancelFrame).toHaveBeenCalledOnce();

    await flushFrame();

    expect(callback).not.toHaveBeenCalled();
  });
});
