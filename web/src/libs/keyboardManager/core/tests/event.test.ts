import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { makeRef, press } from './coreHarness';

type EventModule = typeof import('../event');
type QueueModule = typeof import('../queue');

let event: EventModule;
let queue: QueueModule;

beforeEach(async () => {
  vi.resetModules();
  event = await import('../event');
  queue = await import('../queue');
});

afterEach(() => {
  event.removeEventListener();
});

describe('keyboard event handling', () => {
  it('calls the queued callback with the pressed event', () => {
    const callback = vi.fn();
    queue.getOrCreateQueue('Escape').push(makeRef(callback));

    event.addEventListener();
    press('Escape');

    expect(callback).toHaveBeenCalledOnce();
    expect(callback.mock.calls[0]?.[0]).toBeInstanceOf(KeyboardEvent);
    expect(callback.mock.calls[0]?.[0].key).toBe('Escape');
  });

  it('ignores keys that have no queue', () => {
    const callback = vi.fn();
    queue.getOrCreateQueue('Escape').push(makeRef(callback));

    event.addEventListener();
    press('Enter');

    expect(callback).not.toHaveBeenCalled();
  });

  it('ignores an empty queue', () => {
    const callback = vi.fn();
    queue.getOrCreateQueue('Escape').push(makeRef(callback));
    queue.getOrCreateQueue('Enter');

    event.addEventListener();
    press('Enter');

    expect(callback).not.toHaveBeenCalled();
  });

  it('calls only the last callback of the queue', () => {
    const first = vi.fn();
    const second = vi.fn();

    queue.getOrCreateQueue('Escape').push(makeRef(first), makeRef(second));

    event.addEventListener();
    press('Escape');

    expect(second).toHaveBeenCalledOnce();
    expect(first).not.toHaveBeenCalled();
  });

  it('stops handling keys after the listener is removed', () => {
    const callback = vi.fn();
    queue.getOrCreateQueue('Escape').push(makeRef(callback));

    event.addEventListener();
    event.removeEventListener();
    press('Escape');

    expect(callback).not.toHaveBeenCalled();
  });
});
