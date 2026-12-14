import { expect, vi } from 'vitest';

type AnalyticsModule = typeof import('~/libs/analytics');

/**
 * The shared `vi.mock` factory for the `~/libs/analytics` barrel (the api-mock
 * pattern): every `track*` helper becomes a `vi.fn()` spy while the catalog,
 * the debouncer factory and the other exports stay real — debounced tracking
 * paths run their true timers without emitting a real event. Suites wire it
 * as `vi.mock('~/libs/analytics', async (importOriginal) => (await
 * import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal))`
 * and read the spies through the mocked namespace import.
 */
export const analyticsSpiesFactory = async (
  importOriginal: () => Promise<unknown>,
): Promise<Record<string, unknown>> => {
  const actual = (await importOriginal()) as AnalyticsModule;

  return Object.fromEntries(
    Object.entries(actual).map(([name, value]) => [
      name,
      typeof value === 'function' && name.startsWith('track') ? vi.fn() : value,
    ]),
  );
};

/** Clears every `track*` spy of a mocked `~/libs/analytics` barrel. */
export const clearTrackers = (analytics: unknown): void => {
  for (const [name, value] of Object.entries(analytics as object)) {
    if (name.startsWith('track')) {
      vi.mocked(value as () => void).mockClear();
    }
  }
};

/** Asserts that no `track*` helper of a mocked barrel was called. */
export const expectNoTracking = (analytics: unknown): void => {
  for (const [name, value] of Object.entries(analytics as object)) {
    if (name.startsWith('track')) {
      expect(value as () => void, name).not.toHaveBeenCalled();
    }
  }
};
