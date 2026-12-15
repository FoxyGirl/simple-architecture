import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { sendBeaconJson } from '../beacon';
import { configureApi, resetApi } from '../configure';

import { createBeaconHarness } from './beaconHarness';

// A neutral fixture name: catalog event-name literals must stay inside the
// analytics adapter catalog (its guard suite scans every file).
const BODY = { events: [{ name: 'test_event', payload: {} }] };
const PATH = '/api/analytics/events';

describe('api sendBeaconJson', () => {
  const harness = createBeaconHarness();

  beforeEach(() => harness.setup());

  afterEach(() => {
    harness.teardown();
    resetApi();
  });

  it('beacons the JSON body to the configured base URL and path', async () => {
    configureApi({ baseUrl: 'https://api.test' });

    expect(sendBeaconJson(PATH, BODY)).toBe(true);
    expect(harness.calls).toHaveLength(1);
    expect(harness.calls[0]?.url).toBe(`https://api.test${PATH}`);

    const blob = harness.calls[0]?.data as Blob;

    expect(blob.type).toBe('application/json');
    expect(JSON.parse(await blob.text())).toEqual(BODY);
  });

  it('keeps the URL same-origin relative with the default base URL', () => {
    sendBeaconJson(PATH, BODY);

    expect(harness.calls[0]?.url).toBe(PATH);
  });

  it('passes the browser verdict through', () => {
    harness.setResult(false);

    expect(sendBeaconJson(PATH, BODY)).toBe(false);
    expect(harness.calls).toHaveLength(1);
  });

  it('returns false without beaconing when sendBeacon is unavailable', () => {
    harness.removeSendBeacon();

    expect(sendBeaconJson(PATH, BODY)).toBe(false);
    expect(harness.calls).toEqual([]);
  });

  it('returns false instead of throwing when the beacon call fails', () => {
    harness.failWith(new Error('beacon refused'));

    expect(() => sendBeaconJson(PATH, BODY)).not.toThrow();
    expect(sendBeaconJson(PATH, BODY)).toBe(false);
  });
});
