import type { FeatureFlags } from './types';

// The in-memory feature-flag storage required by PRD 011: a plain object
// mapping feature name -> boolean, seeded on every process start with the two
// initial flags. It lives in the server process memory — runtime mutations
// are lost on restart (the list returns to the seeded state) and it is not
// shared between server instances. The seeded object and the reset helper are
// exported so the app-level suites can mutate the store directly and reset it
// between cases (the same seam as `favoritesByEmail`); the routes only touch
// the store through the helpers below.
const SEEDED_FLAGS: FeatureFlags = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
};

export const featureFlags: FeatureFlags = { ...SEEDED_FLAGS };

/** The full flag object as a snapshot copy, safe to serialize. */
export const getAllFlags = (): FeatureFlags => ({ ...featureFlags });

/** One own-property flag's boolean; `undefined` when it does not exist. */
export const getFlag = (name: string): boolean | undefined =>
  Object.hasOwn(featureFlags, name) ? featureFlags[name] : undefined;

/** Restore the seeded state — the suites' stand-in for a server restart. */
export const resetFeatureFlags = (): void => {
  for (const name of Object.keys(featureFlags)) delete featureFlags[name];

  Object.assign(featureFlags, SEEDED_FLAGS);
};
