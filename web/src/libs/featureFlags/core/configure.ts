import type {
  CreateFeatureFlagEventSource,
  FeatureFlagsConfig,
  FeatureFlagEventSource,
} from '../types';

/** The same-origin stream path, matching the `/api` convention of the app. */
export const DEFAULT_FEATURE_FLAGS_URL = '/api/feature-flags/events';

const noopEventSource = (): FeatureFlagEventSource => ({
  addEventListener: () => {},
  close: () => {},
});

/**
 * The default transport: the browser's auto-reconnecting `EventSource`.
 * Outside a browser (jsdom, SSR) the constructor is absent — the factory then
 * returns a no-op source, so consumers never crash and the snapshot simply
 * stays empty until a real stream exists.
 */
const createBrowserEventSource: CreateFeatureFlagEventSource = (url) => {
  if (typeof EventSource === 'undefined') return noopEventSource();

  const source = new EventSource(url);

  return {
    addEventListener: (type, listener) => {
      source.addEventListener(type, (event) => {
        listener({ data: (event as MessageEvent<string>).data });
      });
    },
    close: () => source.close(),
  };
};

const DEFAULT_CONFIG: FeatureFlagsConfig = {
  url: DEFAULT_FEATURE_FLAGS_URL,
  createEventSource: createBrowserEventSource,
};

let config: FeatureFlagsConfig = DEFAULT_CONFIG;

/** Override the stream URL and/or the transport — the composition seam. */
export const configureFeatureFlags = (
  overrides: Partial<FeatureFlagsConfig>,
): void => {
  config = { ...config, ...overrides };
};

/** Restore the same-origin URL and the browser transport. */
export const resetFeatureFlags = (): void => {
  config = DEFAULT_CONFIG;
};

export const getFeatureFlagsConfig = (): FeatureFlagsConfig => config;
