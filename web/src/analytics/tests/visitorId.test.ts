import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getVisitorId } from '../visitorId';

const KEY = 'screenscout_visitor_id';
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('analytics visitor id', () => {
  beforeEach(() => localStorage.clear());

  afterEach(() => vi.restoreAllMocks());

  it('creates and persists a UUID on the first read', () => {
    const id = getVisitorId();

    expect(id).toMatch(UUID_RE);
    expect(localStorage.getItem(KEY)).toBe(id);
  });

  it('reuses the stored id on subsequent reads', () => {
    const first = getVisitorId();

    expect(getVisitorId()).toBe(first);
    expect(getVisitorId()).toBe(first);
  });

  it('recreates the id only when it is absent', () => {
    const first = getVisitorId();

    localStorage.clear();

    const second = getVisitorId();

    expect(second).not.toBe(first);
    expect(second).toMatch(UUID_RE);
    expect(localStorage.getItem(KEY)).toBe(second);
  });

  it('treats an empty stored value as absent', () => {
    localStorage.setItem(KEY, '');

    const id = getVisitorId();

    expect(id).toMatch(UUID_RE);
    expect(localStorage.getItem(KEY)).toBe(id);
  });

  it('falls back to a stable in-memory id when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage denied');
    });

    const first = getVisitorId();

    expect(first).toMatch(UUID_RE);
    expect(getVisitorId()).toBe(first);
  });
});
