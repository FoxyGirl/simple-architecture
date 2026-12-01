import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { createApp } from '@server/app';
import { featureFlags, resetFeatureFlags } from '@server/routes/feature-flags';

const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
};

describe('GET /api/feature-flags', () => {
  beforeEach(resetFeatureFlags);

  it('answers 200 with the exact seeded object and needs no cookie', async () => {
    const response = await request(createApp()).get('/api/feature-flags');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(SEEDED);
  });

  it('serves only boolean values', async () => {
    const response = await request(createApp()).get('/api/feature-flags');

    expect(Object.values(response.body)).not.toHaveLength(0);
    for (const value of Object.values(response.body)) {
      expect(typeof value).toBe('boolean');
    }
  });

  it('serves the live store and the seeded state again after a reset', async () => {
    featureFlags.isNeonCardsEnabled = false;
    featureFlags.isRuntimeAdded = true;

    const mutated = await request(createApp()).get('/api/feature-flags');

    expect(mutated.body).toEqual({
      isNeonCardsEnabled: false,
      isRuntimeAdded: true,
      isShowDetailsEnabled: true,
    });

    // The restart stand-in: resetting the seam restores the seeded state.
    resetFeatureFlags();

    const restored = await request(createApp()).get('/api/feature-flags');

    expect(restored.body).toEqual(SEEDED);
  });
});
