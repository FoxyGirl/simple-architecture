import { beforeEach, describe, expect, it } from 'vitest';

import { ANALYTICS_USER_KIND } from '@server/routes/analytics';

import {
  getUsers,
  getUsersAnonymous,
  login,
  postEvents,
  postEventsAnonymous,
  resetStores,
} from './analytics-probe';

const ADMIN = 'admin@test.dev';
const VIEWER = 'TeAm.AdMin@test.dev';
const USER = 'user@test.dev';
const VISITOR = '9b2f7c31-5a4e-4d0b-9c2f-1e8a7b6c5d4e';
const OTHER_VISITOR = '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d';

type Summary = {
  id: string;
  kind: string;
  label: string;
  eventCount: number;
  lastEventAt: number;
};

describe('analytics viewer API', () => {
  let adminCookie: string;
  let userCookie: string;

  beforeEach(async () => {
    resetStores();
    adminCookie = await login(ADMIN);
    userCookie = await login(USER);
  });

  it('GET /api/analytics/users is 401 without a session', async () => {
    const response = await getUsersAnonymous();

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Authentication required' });
  });

  it('GET /api/analytics/users is 403 for an email without admin', async () => {
    const response = await getUsers(userCookie);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ error: 'Analytics access required' });
  });

  it('GET /api/analytics/users is 200 for admin emails in any case', async () => {
    expect((await getUsers(adminCookie)).status).toBe(200);

    const viewerCookie = await login(VIEWER);

    expect((await getUsers(viewerCookie)).status).toBe(200);
  });

  it('GET /api/analytics/users lists users first, then visitors', async () => {
    await postEventsAnonymous([
      { name: 'page_view', anonymousId: VISITOR },
      { name: 'page_view', anonymousId: OTHER_VISITOR },
    ]);
    await postEvents(userCookie, [
      { name: 'search_submit' },
      { name: 'search_input' },
    ]);
    await postEvents(adminCookie, [{ name: 'app_boot' }]);

    const rows = (await getUsers(adminCookie)).body as Summary[];

    expect(rows.map((row) => row.id)).toEqual([
      USER,
      ADMIN,
      VISITOR,
      OTHER_VISITOR,
    ]);
    expect(rows.map((row) => row.kind)).toEqual([
      ANALYTICS_USER_KIND.USER,
      ANALYTICS_USER_KIND.USER,
      ANALYTICS_USER_KIND.ANONYMOUS,
      ANALYTICS_USER_KIND.ANONYMOUS,
    ]);
    expect(rows.map((row) => row.eventCount)).toEqual([2, 1, 1, 1]);
    expect(rows[0]?.label).toBe(USER);
    expect(rows.every((row) => typeof row.lastEventAt === 'number')).toBe(true);
    // Only identities that actually have events are listed.
    expect(rows.every((row) => row.eventCount > 0)).toBe(true);
  });
});
