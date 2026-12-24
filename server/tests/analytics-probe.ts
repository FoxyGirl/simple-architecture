import request from 'supertest';

import { createApp } from '@server/app';
import { sessions } from '@server/auth';
import { eventsByUserId, resetAnalyticsEvents } from '@server/routes/analytics';

// Shared supertest probes for the analytics app-level suites: every helper
// authenticates through the real login endpoint and replays the returned
// session cookie explicitly, so no suite depends on a shared cookie jar
// (the favorites-probe.ts pattern). The storage seams are re-exported so
// the suites reset and inspect the store from one place.
type Headers = Record<string, string | string[] | undefined>;

const setCookieOf = (response: { headers: Headers }): string => {
  const header = response.headers['set-cookie'];
  const value = Array.isArray(header) ? header[0] : header;

  return typeof value === 'string' ? value : '';
};

const cookieOf = (response: { headers: Headers }): string =>
  setCookieOf(response).split(';')[0] ?? '';

export const login = async (email: string): Promise<string> =>
  cookieOf(await request(createApp()).post('/api/auth/login').send({ email }));

export const postEvents = (cookie: string, events: unknown[]) =>
  request(createApp())
    .post('/api/analytics/events')
    .set('Cookie', cookie)
    .send({ events });

export const postEventsAnonymous = (events: unknown[]) =>
  request(createApp()).post('/api/analytics/events').send({ events });

/** Posts an arbitrary raw body — the malformed-envelope cases. */
export const postRawBody = (body: unknown) =>
  request(createApp())
    .post('/api/analytics/events')
    .send(body as object);

export const getUsers = (cookie: string) =>
  request(createApp()).get('/api/analytics/users').set('Cookie', cookie);

export const getUsersAnonymous = () =>
  request(createApp()).get('/api/analytics/users');

export const getUserHistory = (cookie: string, id: string) =>
  request(createApp())
    .get(`/api/analytics/users/${encodeURIComponent(id)}/events`)
    .set('Cookie', cookie);

export const getUserHistoryAnonymous = (id: string) =>
  request(createApp()).get(
    `/api/analytics/users/${encodeURIComponent(id)}/events`,
  );

export const getFunnel = (cookie: string) =>
  request(createApp()).get('/api/analytics/funnel').set('Cookie', cookie);

export const getFunnelAnonymous = () =>
  request(createApp()).get('/api/analytics/funnel');

/** The restart stand-in: both in-memory stores lose everything. */
export const resetStores = (): void => {
  resetAnalyticsEvents();

  for (const token of Object.keys(sessions)) delete sessions[token];
};

export { eventsByUserId, resetAnalyticsEvents };
