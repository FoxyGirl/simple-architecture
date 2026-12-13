import { beforeEach, describe, expect, it } from 'vitest';

import {
  eventsByUserId,
  postEventsAnonymous,
  postRawBody,
  resetStores,
} from './analytics-probe';

const VISITOR = '9b2f7c31-5a4e-4d0b-9c2f-1e8a7b6c5d4e';

// One entry more than MAX_BATCH_SIZE (routes/analytics/validation.ts).
const oversizeBatch = () =>
  Array.from({ length: 101 }, (_, index) => ({
    name: 'page_view',
    anonymousId: VISITOR,
    payload: { index },
  }));

describe('analytics batch validation', () => {
  beforeEach(resetStores);

  it('POST discards invalid entries and keeps the valid one', async () => {
    const response = await postEventsAnonymous([
      42,
      'garbage',
      null,
      [],
      { name: '' },
      { name: 'x'.repeat(101), anonymousId: VISITOR },
      { name: 'page_view', payload: 'not-an-object', anonymousId: VISITOR },
      { name: 42, anonymousId: VISITOR },
      { name: 'search_submit', anonymousId: VISITOR },
    ]);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ accepted: 1 });
    expect(eventsByUserId[VISITOR]).toHaveLength(1);
    expect(eventsByUserId[VISITOR]?.[0]?.name).toBe('search_submit');
  });

  it('POST rejects a body without an events array', async () => {
    for (const body of [{}, { events: 'nope' }, []]) {
      expect((await postRawBody(body)).status).toBe(400);
    }

    expect(eventsByUserId).toEqual({});
  });

  it('POST rejects an oversize batch without storing anything', async () => {
    const response = await postEventsAnonymous(oversizeBatch());

    expect(response.status).toBe(400);
    expect(eventsByUserId).toEqual({});
  });
});
