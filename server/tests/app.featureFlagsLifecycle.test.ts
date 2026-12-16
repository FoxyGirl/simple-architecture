import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  deleteFlag,
  featureFlags,
  getFlags,
  login,
  patchFlag,
  postFlag,
  resetFeatureFlags,
} from './feature-flags-probe';

const ADMIN = 'admin@example.com';
const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
  isBuyTicketEnabled: true,
};

describe('feature-flag lifecycle across clients', () => {
  beforeEach(() => {
    resetFeatureFlags();
    vi.stubEnv('ADMIN_EMAILS', ADMIN);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('treats seeded flags exactly like runtime flags', async () => {
    const cookie = await login(ADMIN);

    // A runtime flag goes through the same PATCH/DELETE lifecycle...
    await postFlag(cookie, { name: 'isXEnabled', value: true });
    const patched = await patchFlag(cookie, 'isXEnabled', { value: false });
    const removed = await deleteFlag(cookie, 'isXEnabled');

    expect(patched.status).toBe(200);
    expect(removed.status).toBe(200);

    // ...and the seeded flags accept the same operations.
    const seededPatch = await patchFlag(cookie, 'isShowDetailsEnabled', {
      value: false,
    });
    const seededRemove = await deleteFlag(cookie, 'isNeonCardsEnabled');

    expect(seededPatch.status).toBe(200);
    expect(seededRemove.status).toBe(200);
    expect(featureFlags).toEqual({
      isShowDetailsEnabled: false,
      isBuyTicketEnabled: true,
    });
  });

  it('publishes every admin mutation to anonymous reads', async () => {
    const cookie = await login(ADMIN);

    await postFlag(cookie, { name: 'isXEnabled', value: true });
    expect((await getFlags()).body.isXEnabled).toBe(true);

    await patchFlag(cookie, 'isXEnabled', { value: false });
    expect((await getFlags()).body.isXEnabled).toBe(false);

    await deleteFlag(cookie, 'isXEnabled');
    expect((await getFlags()).body).toEqual(SEEDED);
  });

  it('restores the seeded state after a reset — the restart stand-in', async () => {
    const cookie = await login(ADMIN);

    await patchFlag(cookie, 'isNeonCardsEnabled', { value: false });
    await deleteFlag(cookie, 'isShowDetailsEnabled');
    await postFlag(cookie, { name: 'isXEnabled', value: true });

    resetFeatureFlags();

    expect(featureFlags).toEqual(SEEDED);
    expect((await getFlags()).body).toEqual(SEEDED);
  });

  it('lets any signed-in non-admin user modify values', async () => {
    const other = await login('other@example.com');

    const response = await patchFlag(other, 'isNeonCardsEnabled', {
      value: false,
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ...SEEDED, isNeonCardsEnabled: false });
    expect((await getFlags()).body.isNeonCardsEnabled).toBe(false);
  });

  it('keeps PATCH open while the allowlist admits nobody', async () => {
    vi.stubEnv('ADMIN_EMAILS', '');
    const cookie = await login(ADMIN);

    const posted = await postFlag(cookie, {
      name: 'isXEnabled',
      value: true,
    });
    const deleted = await deleteFlag(cookie, 'isNeonCardsEnabled');
    const patched = await patchFlag(cookie, 'isNeonCardsEnabled', {
      value: false,
    });

    expect(posted.status).toBe(403);
    expect(deleted.status).toBe(403);
    expect(patched.status).toBe(200);
    expect(featureFlags.isNeonCardsEnabled).toBe(false);
  });
});
