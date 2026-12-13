import type { STATUS } from '~/constants';

/**
 * The outcome of every feature-flag Task, returned to the AdminPage
 * presenter. `'success'` means the backend answered and the Entity now holds
 * the returned full flag object; `'error'` carries the message the presenter
 * decides how to surface.
 */
export type FeatureFlagsResult =
  | { status: typeof STATUS.SUCCESS }
  | { status: typeof STATUS.ERROR; message: string };
