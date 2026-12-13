import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeRef } from './coreHarness';

type QueueModule = typeof import('../queue');

let queue: QueueModule;

beforeEach(async () => {
  vi.resetModules();
  queue = await import('../queue');
});

describe('keyboard queue', () => {
  it('creates a queue for a key and reuses it afterwards', () => {
    const created = queue.getOrCreateQueue('Escape');

    expect(queue.getQueue('Escape')).toBe(created);
    expect(queue.getOrCreateQueue('Escape')).toBe(created);
  });

  it('returns undefined for a key that has no queue yet', () => {
    expect(queue.getQueue('Enter')).toBeUndefined();
  });

  it('reports whether every queue is empty', () => {
    expect(queue.allQueuesAreEmpty()).toBe(true);

    const escapeQueue = queue.getOrCreateQueue('Escape');
    escapeQueue.push(makeRef());

    expect(queue.allQueuesAreEmpty()).toBe(false);

    escapeQueue.length = 0;

    expect(queue.allQueuesAreEmpty()).toBe(true);
  });

  it('keeps the queues of different keys isolated', () => {
    const escapeQueue = queue.getOrCreateQueue('Escape');
    const enterQueue = queue.getOrCreateQueue('Enter');

    escapeQueue.push(makeRef());

    expect(enterQueue).toHaveLength(0);
    expect(queue.allQueuesAreEmpty()).toBe(false);
  });
});
