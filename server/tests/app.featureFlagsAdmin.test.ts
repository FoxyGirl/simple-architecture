import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  featureFlags,
  getFlags,
  login,
  postFlag,
  postFlagAnonymous,
  resetFeatureFlags,
} from './feature-flags-probe';

const ADMIN = 'admin@example.com';
const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
  isBuyTicketEnabled: true,
};
const VALID_BODY = { name: 'isXEnabled', value: false };

describe('POST /api/feature-flags', () => {
  beforeEach(() => {
    resetFeatureFlags();
    vi.stubEnv('ADMIN_EMAILS', ` ${ADMIN.toUpperCase()}, `);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('adds a flag for an admin and serves it to anonymous clients', async () => {
    const response = await postFlag(await login(ADMIN), VALID_BODY);
    const expected = { ...SEEDED, isXEnabled: false };

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expected);
    expect((await getFlags()).body).toEqual(expected);
  });

  it('answers 409 for an existing name and changes nothing', async () => {
    const response = await postFlag(await login(ADMIN), {
      name: 'isNeonCardsEnabled',
      value: false,
    });

    expect(response.status).toBe(409);
    expect(typeof response.body.error).toBe('string');
    expect(featureFlags).toEqual(SEEDED);
  });

  it('answers 401 without a session, even with an invalid body', async () => {
    for (const body of [VALID_BODY, { junk: true }]) {
      const response = await postFlagAnonymous(body);

      expect(response.status).toBe(401);
      expect(typeof response.body.error).toBe('string');
    }

    expect(featureFlags).toEqual(SEEDED);
  });

  it('answers 403 for a signed-in non-admin, even with an invalid body', async () => {
    const cookie = await login('other@example.com');

    for (const body of [VALID_BODY, { junk: true }]) {
      expect((await postFlag(cookie, body)).status).toBe(403);
    }

    expect(featureFlags).toEqual(SEEDED);
  });

  it('answers 400 on invalid bodies from an admin and changes nothing', async () => {
    const cookie = await login(ADMIN);

    for (const body of [
      {},
      { value: true },
      { name: '', value: true },
      { name: 'isXEnabled' },
      { name: 'isXEnabled', value: 'yes' },
      { name: 7, value: true },
    ]) {
      expect((await postFlag(cookie, body)).status).toBe(400);
    }

    expect(featureFlags).toEqual(SEEDED);
  });

  it('answers 403 for every session while ADMIN_EMAILS admits nobody', async () => {
    const cookie = await login(ADMIN);

    for (const value of ['', ' , ']) {
      vi.stubEnv('ADMIN_EMAILS', value);

      expect((await postFlag(cookie, VALID_BODY)).status).toBe(403);
    }

    // The unset case: drop the variable entirely (vi.unstubAllEnvs in the
    // afterEach restores the stub bookkeeping).
    delete process.env.ADMIN_EMAILS;

    expect((await postFlag(cookie, VALID_BODY)).status).toBe(403);
    expect(featureFlags).toEqual(SEEDED);
  });

  it('matches the allowlist tolerantly for normalization', async () => {
    vi.stubEnv('ADMIN_EMAILS', ' Admin@Example.com ');

    const response = await postFlag(await login(ADMIN), VALID_BODY);

    expect(response.status).toBe(200);
    expect(response.body.isXEnabled).toBe(false);
  });
});
