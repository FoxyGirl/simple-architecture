import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { featureFlags, resetFeatureFlags } from '../storage';
import { broadcastFlags, countStreamClients } from '../stream';

import {
  closeAllStreamStubs,
  dataOf,
  openFlagStreamStub,
} from './streamHarness';

const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
  isBuyTicketEnabled: true,
};

describe('feature-flags SSE stream', () => {
  beforeEach(resetFeatureFlags);

  afterEach(() => {
    closeAllStreamStubs();
    vi.restoreAllMocks();
  });

  it('answers with SSE headers and the current snapshot on connect', () => {
    const stream = openFlagStreamStub();

    expect(stream.res.writeHead).toHaveBeenCalledWith(
      200,
      expect.objectContaining({
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      }),
    );
    expect(stream.res.flushHeaders).toHaveBeenCalledOnce();
    expect(stream.chunks[0]).toMatch(/^event: flags\ndata: /);
    expect(dataOf(stream.chunks[0])).toEqual(SEEDED);
    expect(countStreamClients()).toBe(1);
  });

  it('broadcasts the current full object to every connected client', () => {
    const first = openFlagStreamStub();
    const second = openFlagStreamStub();

    featureFlags.isNeonCardsEnabled = false;
    broadcastFlags();

    expect(dataOf(first.chunks[1])).toEqual({
      ...SEEDED,
      isNeonCardsEnabled: false,
    });
    expect(dataOf(second.chunks[1])).toEqual({
      ...SEEDED,
      isNeonCardsEnabled: false,
    });
  });

  it('deregisters a closed client and never writes to it again', () => {
    const first = openFlagStreamStub();
    const second = openFlagStreamStub();

    first.close();

    expect(countStreamClients()).toBe(1);

    broadcastFlags();

    expect(first.chunks).toHaveLength(1);
    expect(dataOf(second.chunks[1])).toEqual(SEEDED);
  });

  it('keeps idle clients alive with one unref-ed heartbeat', () => {
    const unref = vi.fn();
    const interval = { unref } as unknown as NodeJS.Timeout;
    const setIntervalSpy = vi
      .spyOn(globalThis, 'setInterval')
      .mockReturnValue(interval);
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');

    const stream = openFlagStreamStub();
    const second = openFlagStreamStub();

    expect(setIntervalSpy).toHaveBeenCalledOnce();
    expect(setIntervalSpy.mock.calls[0]?.[1]).toBe(30_000);
    expect(unref).toHaveBeenCalledOnce();

    const tick = setIntervalSpy.mock.calls[0]?.[0] as () => void;

    tick();

    expect(stream.chunks.at(-1)).toBe(': ping\n\n');

    stream.close();

    expect(clearIntervalSpy).not.toHaveBeenCalled();

    second.close();

    expect(clearIntervalSpy).toHaveBeenCalledWith(interval);
  });
});
