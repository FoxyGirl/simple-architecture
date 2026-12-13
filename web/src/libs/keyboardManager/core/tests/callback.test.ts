import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { WrappedCallbackRef } from '../../types';

import { makeRef, press } from './coreHarness';

type CallbackModule = typeof import('../callback');
type QueueModule = typeof import('../queue');

let keyboardCallback: CallbackModule;
let queue: QueueModule;
let disposers: Array<() => void>;

beforeEach(async () => {
  vi.resetModules();
  keyboardCallback = await import('../callback');
  queue = await import('../queue');
  disposers = [];
});

afterEach(() => {
  disposers.splice(0).forEach((dispose) => dispose());
  vi.restoreAllMocks();
});

const register = (key: string, ref: WrappedCallbackRef) => {
  const dispose = keyboardCallback.addCallback({ key, wrappedCallback: ref });
  disposers.push(dispose);
  return dispose;
};

const keydownCalls = (calls: ReadonlyArray<readonly unknown[]>) =>
  calls.filter(([type]) => type === 'keydown');

describe('keyboard callback registration', () => {
  it('registers the callback and starts listening', () => {
    const callback = vi.fn();

    register('Escape', makeRef(callback));
    press('Escape');

    expect(callback).toHaveBeenCalledOnce();
  });

  it('adds the window listener only for the first registration', () => {
    const addListener = vi.spyOn(window, 'addEventListener');

    register('Escape', makeRef());
    register('Enter', makeRef());

    expect(keydownCalls(addListener.mock.calls)).toHaveLength(1);
  });

  it('removes only the callback it registered', () => {
    const first = makeRef();
    const second = makeRef();

    const disposeFirst = register('Escape', first);
    register('Escape', second);
    disposeFirst();

    expect(queue.getQueue('Escape')).toEqual([second]);
  });

  it('removes the window listener when the last callback unregisters', () => {
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const disposeFirst = register('Escape', makeRef());
    const disposeSecond = register('Enter', makeRef());

    disposeFirst();

    expect(keydownCalls(removeListener.mock.calls)).toHaveLength(0);

    disposeSecond();

    expect(keydownCalls(removeListener.mock.calls)).toHaveLength(1);
  });

  it('handles removing the same callback twice', () => {
    const callback = vi.fn();
    const dispose = register('Escape', makeRef(callback));

    dispose();
    expect(() => dispose()).not.toThrow();

    press('Escape');
    expect(callback).not.toHaveBeenCalled();
  });

  it('starts listening again after every queue drained', () => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const dispose = register('Escape', makeRef());

    dispose();
    register('Enter', makeRef());

    expect(keydownCalls(addListener.mock.calls)).toHaveLength(2);
  });
});
