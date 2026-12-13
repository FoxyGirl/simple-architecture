import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANALYTICS_USER_KIND } from '@server/routes/analytics';

import {
  eventsByUserId,
  getUserHistory,
  getUsers,
  login,
  postEvents,
  postEventsAnonymous,
  resetStores,
} from './analytics-probe';

const ADMIN = 'admin@test.dev';
const USER = 'user@test.dev';
const VISITOR = '9b2f7c31-5a4e-4d0b-9c2f-1e8a7b6c5d4e';

describe('analytics event ingestion', () => {
  let adminCookie: string;
  let userCookie: string;
  let mockedFetch: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    // Reset the in-memory seams; the mocked fetch lets the suites prove
    // the analytics routes never reach TVmaze.
    resetStores();
    adminCookie = await login(ADMIN);
    userCookie = await login(USER);
    mockedFetch = vi.fn();
    vi.stubGlobal('fetch', mockedFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('POST /api/analytics/events accepts a batch without a session', async () => {
    const response = await postEventsAnonymous([
      { name: 'page_view', payload: { path: '/home' }, anonymousId: VISITOR },
    ]);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ accepted: 1 });

    const [stored] = eventsByUserId[VISITOR] ?? [];

    expect(stored).toMatchObject({
      userId: VISITOR,
      userKind: ANALYTICS_USER_KIND.ANONYMOUS,
      name: 'page_view',
      payload: { path: '/home' },
    });
    expect(stored?.id).not.toBe('');
    expect(stored?.timestamp).toBeGreaterThan(0);
  });

  it('POST stores a session batch under the signed-in email', async () => {
    const response = await postEvents(userCookie, [
      { name: 'search_submit', payload: { query: 'breaking bad' } },
    ]);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ accepted: 1 });
    expect(eventsByUserId[USER]?.[0]).toMatchObject({
      userId: USER,
      userKind: ANALYTICS_USER_KIND.USER,
      name: 'search_submit',
    });
  });

  it('POST keeps the anonymous stamp over a present session', async () => {
    // Events queued before sign-in and flushed after it stay anonymous.
    const response = await postEvents(userCookie, [
      { name: 'page_view', anonymousId: VISITOR },
    ]);

    expect(response.body).toEqual({ accepted: 1 });
    expect(eventsByUserId[VISITOR]?.[0]?.userKind).toBe(
      ANALYTICS_USER_KIND.ANONYMOUS,
    );
    expect(eventsByUserId[USER]).toBeUndefined();
  });

  it('POST drops an event with neither a visitor id nor a session', async () => {
    const response = await postEventsAnonymous([{ name: 'page_view' }]);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ accepted: 0 });
    expect(eventsByUserId).toEqual({});
  });

  it('serves analytics without any upstream TVmaze call', async () => {
    await postEventsAnonymous([{ name: 'page_view', anonymousId: VISITOR }]);
    await postEvents(userCookie, [{ name: 'search_submit' }]);
    await getUsers(adminCookie);
    await getUserHistory(adminCookie, VISITOR);

    expect(mockedFetch).not.toHaveBeenCalled();
  });
});
