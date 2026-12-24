import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  deleteFlag,
  deleteFlagAnonymous,
  featureFlags,
  getFlagByName,
  login,
  patchFlag,
  patchFlagAnonymous,
  resetFeatureFlags,
} from './feature-flags-probe';

const ADMIN = 'admin@example.com';
const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
  isBuyTicketEnabled: true,
};
const REST_OF_SEEDED = { isNeonCardsEnabled: true, isBuyTicketEnabled: true };

describe('feature-flag mutations', () => {
  beforeEach(() => {
    resetFeatureFlags();
    vi.stubEnv('ADMIN_EMAILS', ADMIN);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('PATCH /api/feature-flags/:name', () => {
    it('sets an existing flag for an admin and serves it publicly', async () => {
      const response = await patchFlag(
        await login(ADMIN),
        'isNeonCardsEnabled',
        { value: false },
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ...SEEDED, isNeonCardsEnabled: false });
      expect((await getFlagByName('isNeonCardsEnabled')).body).toEqual({
        isNeonCardsEnabled: false,
      });
    });

    it('answers 404 for an unknown name and changes nothing', async () => {
      const response = await patchFlag(await login(ADMIN), 'noSuchFlag', {
        value: true,
      });

      expect(response.status).toBe(404);
      expect(typeof response.body.error).toBe('string');
      expect(featureFlags).toEqual(SEEDED);
    });

    it('answers 400 on invalid bodies from an admin and changes nothing', async () => {
      const cookie = await login(ADMIN);

      for (const body of [{}, { value: 'true' }, { value: 1 }]) {
        const response = await patchFlag(cookie, 'isNeonCardsEnabled', body);

        expect(response.status).toBe(400);
        expect(typeof response.body.error).toBe('string');
      }

      expect(featureFlags).toEqual(SEEDED);
    });

    it('answers 401 without a session and 400 for a non-admin invalid body', async () => {
      const anonymous = await patchFlagAnonymous('isNeonCardsEnabled', {});

      expect(anonymous.status).toBe(401);
      expect(typeof anonymous.body.error).toBe('string');

      // No admin check runs before validation anymore: a signed-in non-admin
      // with an invalid body gets 400, never 403.
      const other = await login('other@example.com');
      const nonAdmin = await patchFlag(other, 'isNeonCardsEnabled', {});

      expect(nonAdmin.status).toBe(400);
      expect(typeof nonAdmin.body.error).toBe('string');
      expect(featureFlags).toEqual(SEEDED);
    });
  });

  describe('DELETE /api/feature-flags/:name', () => {
    it('removes an existing flag for an admin and serves the rest', async () => {
      const cookie = await login(ADMIN);
      const response = await deleteFlag(cookie, 'isShowDetailsEnabled');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(REST_OF_SEEDED);
      expect((await getFlagByName('isShowDetailsEnabled')).status).toBe(404);
    });

    it('answers 404 for an unknown name and changes nothing', async () => {
      const response = await deleteFlag(await login(ADMIN), 'noSuchFlag');

      expect(response.status).toBe(404);
      expect(typeof response.body.error).toBe('string');
      expect(featureFlags).toEqual(SEEDED);
    });

    it('answers 401/403 and changes nothing', async () => {
      const anonymous = await deleteFlagAnonymous('isNeonCardsEnabled');

      expect(anonymous.status).toBe(401);
      expect(typeof anonymous.body.error).toBe('string');

      const other = await login('other@example.com');
      const nonAdmin = await deleteFlag(other, 'isNeonCardsEnabled');

      expect(nonAdmin.status).toBe(403);
      expect(typeof nonAdmin.body.error).toBe('string');
      expect(featureFlags).toEqual(SEEDED);
    });
  });
});
