import request from 'supertest';

import { createApp } from '@server/app';

// Shared supertest probes for the feature-flag app-level suites: every
// helper authenticates through the real login endpoint and replays the
// returned session cookie explicitly, so no suite depends on a shared cookie
// jar (the favorites-probe.ts pattern). The storage seams are re-exported so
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

export const getFlags = () => request(createApp()).get('/api/feature-flags');

export const postFlag = (cookie: string, body: object) =>
  request(createApp())
    .post('/api/feature-flags')
    .set('Cookie', cookie)
    .send(body);

export const postFlagAnonymous = (body: object) =>
  request(createApp()).post('/api/feature-flags').send(body);

export const patchFlag = (cookie: string, name: string, body: object) =>
  request(createApp())
    .patch(`/api/feature-flags/${name}`)
    .set('Cookie', cookie)
    .send(body);

export const patchFlagAnonymous = (name: string, body: object) =>
  request(createApp()).patch(`/api/feature-flags/${name}`).send(body);

export const deleteFlag = (cookie: string, name: string) =>
  request(createApp())
    .delete(`/api/feature-flags/${name}`)
    .set('Cookie', cookie);

export const deleteFlagAnonymous = (name: string) =>
  request(createApp()).delete(`/api/feature-flags/${name}`);

export const getFlagByName = (name: string) =>
  request(createApp()).get(`/api/feature-flags/${name}`);

export { featureFlags, resetFeatureFlags } from '@server/routes/feature-flags';
