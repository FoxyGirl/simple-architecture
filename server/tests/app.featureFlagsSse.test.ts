import type { Server } from 'node:http';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { resetFeatureFlags } from '@server/routes/feature-flags';

import {
  openFlagStream,
  startServer,
  stopServer,
  type FlagStream,
} from './feature-flags-sse-probe';
import { deleteFlag, login, patchFlag, postFlag } from './feature-flags-probe';

const ADMIN = 'admin@example.com';
const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
  isBuyTicketEnabled: true,
};

describe('GET /api/feature-flags/events', () => {
  let server: Server;
  let origin: string;
  let stream: FlagStream | null = null;

  beforeEach(async () => {
    resetFeatureFlags();
    ({ server, origin } = await startServer());
  });

  afterEach(async () => {
    stream?.close();
    stream = null;
    await stopServer(server);
    vi.unstubAllEnvs();
  });

  const connect = async (): Promise<FlagStream> => {
    stream = await openFlagStream(origin);

    return stream;
  };

  it('answers an SSE stream with the seeded snapshot, not the :name route', async () => {
    const flags = await connect();

    expect(flags.status).toBe(200);
    expect(flags.contentType).toContain('text/event-stream');
    expect(await flags.nextEvent()).toEqual({ event: 'flags', data: SEEDED });
  });

  it('pushes the updated full object after a successful PATCH', async () => {
    const flags = await connect();
    await flags.nextEvent();

    const response = await patchFlag(await login(ADMIN), 'isNeonCardsEnabled', {
      value: false,
    });

    expect(response.status).toBe(200);
    expect(await flags.nextEvent()).toEqual({
      event: 'flags',
      data: { ...SEEDED, isNeonCardsEnabled: false },
    });
  });

  it('broadcasts after successful POST and DELETE too', async () => {
    vi.stubEnv('ADMIN_EMAILS', ADMIN);

    const flags = await connect();
    await flags.nextEvent();

    const created = await postFlag(await login(ADMIN), {
      name: 'isExtraEnabled',
      value: true,
    });

    expect(created.status).toBe(200);
    expect(await flags.nextEvent()).toEqual({
      event: 'flags',
      data: { ...SEEDED, isExtraEnabled: true },
    });

    const removed = await deleteFlag(await login(ADMIN), 'isExtraEnabled');

    expect(removed.status).toBe(200);
    expect(await flags.nextEvent()).toEqual({ event: 'flags', data: SEEDED });
  });

  it('broadcasts nothing when a mutation fails', async () => {
    const flags = await connect();
    await flags.nextEvent();

    const failed = await patchFlag(await login(ADMIN), 'noSuchFlag', {
      value: true,
    });

    expect(failed.status).toBe(404);

    const succeeded = await patchFlag(
      await login(ADMIN),
      'isNeonCardsEnabled',
      {
        value: false,
      },
    );

    expect(succeeded.status).toBe(200);

    // Frames are ordered: a broadcast from the failed request would arrive
    // first and carry the unchanged seeded object.
    expect(await flags.nextEvent()).toEqual({
      event: 'flags',
      data: { ...SEEDED, isNeonCardsEnabled: false },
    });
  });
});
