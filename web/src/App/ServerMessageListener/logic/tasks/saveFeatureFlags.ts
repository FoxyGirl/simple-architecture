import type { ServerMessage } from '~/libs/api';
import { applyFeatureFlags } from '~/libs/featureFlags';

/**
 * The `flags` domain Task: hands the raw payload to the featureFlags store.
 * Parsing and validation stay in the lib — an invalid payload is ignored there
 * and the last good snapshot survives.
 */
export const saveFeatureFlags = (message: ServerMessage): void => {
  applyFeatureFlags(message.data);
};
