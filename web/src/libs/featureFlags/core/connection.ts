import type { FeatureFlags } from '../types';

import { getFeatureFlagsConfig } from './configure';

const FLAGS_EVENT = 'flags';

const isFeatureFlags = (value: unknown): value is FeatureFlags =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((flag) => typeof flag === 'boolean');

const parseFlags = (data: string): FeatureFlags | null => {
  try {
    const parsed: unknown = JSON.parse(data);

    return isFeatureFlags(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

/**
 * Opens the configured flag stream and forwards every valid `flags` snapshot
 * to `onFlags`; an unparseable or non-boolean payload is ignored, so the last
 * good snapshot survives a malformed event. Returns the teardown that closes
 * the source. Reconnection stays the transport's job — the browser
 * `EventSource` reconnects on its own and the server answers with a fresh
 * snapshot on the same listener.
 */
export const openFlagsConnection = (
  onFlags: (flags: FeatureFlags) => void,
): (() => void) => {
  const { createEventSource, url } = getFeatureFlagsConfig();
  const source = createEventSource(url);

  source.addEventListener(FLAGS_EVENT, (event) => {
    const flags = parseFlags(event.data);

    if (flags !== null) onFlags(flags);
  });

  return () => source.close();
};
