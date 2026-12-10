import { describe, expect, it } from 'vitest';

import {
  isBatchWithinSizeLimit,
  isEventBatchBody,
  isEventEntry,
  MAX_BATCH_SIZE,
  MAX_EVENT_NAME_LENGTH,
} from '../validation';

describe('analytics batch validation', () => {
  it('isEventBatchBody accepts the events envelope only', () => {
    expect(isEventBatchBody({ events: [] })).toBe(true);
    expect(isEventBatchBody({ events: [{ name: 'page_view' }] })).toBe(true);

    for (const body of [
      undefined,
      null,
      42,
      'events',
      [],
      {},
      { events: 'nope' },
      { events: {} },
    ]) {
      expect(isEventBatchBody(body)).toBe(false);
    }
  });

  it('isBatchWithinSizeLimit accepts the limit and rejects more', () => {
    const atLimit = new Array(MAX_BATCH_SIZE).fill({ name: 'page_view' });

    expect(isBatchWithinSizeLimit(atLimit)).toBe(true);
    expect(isBatchWithinSizeLimit([...atLimit, { name: 'x' }])).toBe(false);
  });

  it('isEventEntry accepts a named entry with optional payload/id', () => {
    expect(isEventEntry({ name: 'page_view' })).toBe(true);
    expect(isEventEntry({ name: 'page_view', payload: {} })).toBe(true);
    expect(
      isEventEntry({
        name: 'page_view',
        payload: { path: '/' },
        anonymousId: 'v',
      }),
    ).toBe(true);
    // A blank visitor id is a valid entry — attribution falls back later.
    expect(isEventEntry({ name: 'page_view', anonymousId: '' })).toBe(true);
  });

  it('isEventEntry rejects non-object entries', () => {
    for (const entry of [42, 'page_view', null, undefined, true, [], [{}]]) {
      expect(isEventEntry(entry)).toBe(false);
    }
  });

  it('isEventEntry rejects empty, blank or overlong names', () => {
    expect(isEventEntry({ name: '' })).toBe(false);
    expect(isEventEntry({ name: '   ' })).toBe(false);
    expect(isEventEntry({ name: 42 })).toBe(false);
    expect(isEventEntry({ payload: {} })).toBe(false);
    expect(isEventEntry({ name: 'x'.repeat(MAX_EVENT_NAME_LENGTH) })).toBe(
      true,
    );
    expect(isEventEntry({ name: 'x'.repeat(MAX_EVENT_NAME_LENGTH + 1) })).toBe(
      false,
    );
  });

  it('isEventEntry rejects payloads that are not plain objects', () => {
    for (const payload of ['garbage', 42, true, [], null]) {
      expect(isEventEntry({ name: 'page_view', payload })).toBe(false);
    }
  });

  it('isEventEntry rejects anonymousIds that are not strings', () => {
    for (const anonymousId of [42, true, {}, []]) {
      expect(isEventEntry({ name: 'page_view', anonymousId })).toBe(false);
    }
  });
});
