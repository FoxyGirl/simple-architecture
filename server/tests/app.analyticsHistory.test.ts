import { beforeEach, describe, expect, it } from 'vitest';

import { ANALYTICS_USER_KIND } from '@server/routes/analytics';

import {
  getUserHistory,
  getUserHistoryAnonymous,
  login,
  postEvents,
  postEventsAnonymous,
  resetStores,
} from './analytics-probe';

const ADMIN = 'admin@test.dev';
const USER = 'user@test.dev';
const VISITOR = '9b2f7c31-5a4e-4d0b-9c2f-1e8a7b6c5d4e';

describe('analytics history API', () => {
  let adminCookie: string;
  let userCookie: string;

  beforeEach(async () => {
    resetStores();
    adminCookie = await login(ADMIN);
    userCookie = await login(USER);
  });

  it('GET /api/analytics/users/:id/events guards like the list', async () => {
    expect((await getUserHistoryAnonymous(VISITOR)).status).toBe(401);
    expect((await getUserHistory(userCookie, VISITOR)).status).toBe(403);
    expect((await getUserHistory(adminCookie, VISITOR)).status).toBe(200);
  });

  it('GET users/:id/events serves the history in ascending time', async () => {
    await postEventsAnonymous([
      { name: 'page_view', anonymousId: VISITOR },
      { name: 'search_submit', anonymousId: VISITOR },
      { name: 'show_details_open', anonymousId: VISITOR },
    ]);

    const response = await getUserHistory(adminCookie, VISITOR);
    const events = response.body as { name: string; timestamp: number }[];

    expect(response.status).toBe(200);
    expect(events.map((event) => event.name)).toEqual([
      'page_view',
      'search_submit',
      'show_details_open',
    ]);

    const stamps = events.map((event) => event.timestamp);

    expect(stamps).toEqual([...stamps].sort((left, right) => left - right));
  });

  it('GET users/:id/events decodes an encoded email id', async () => {
    await postEvents(userCookie, [{ name: 'sign_in' }]);

    const response = await getUserHistory(adminCookie, USER);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({
      userId: USER,
      userKind: ANALYTICS_USER_KIND.USER,
      name: 'sign_in',
    });
  });

  it('GET users/:id/events answers [] for an unknown id', async () => {
    const response = await getUserHistory(adminCookie, 'nobody-here');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});
