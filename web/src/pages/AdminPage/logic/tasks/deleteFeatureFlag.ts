import { toErrorMessage } from '~/api/errors';
import { buildApiUrl, requestJson } from '~/api/request';
import { STATUS } from '~/constants';
import { store } from '~/store';
import { setFeatureFlags, type FeatureFlags } from '~/store/featureFlags';

import type { FeatureFlagsResult } from './types';

/** The write operation of this Task: remove an existing flag. */
const removeFlag = (name: string): Promise<FeatureFlags> =>
  requestJson<FeatureFlags>(
    buildApiUrl(`/api/feature-flags/${encodeURIComponent(name)}`),
    { method: 'DELETE' },
  );

/**
 * The feature-flag deletion Task: removes the named flag and stores the full
 * flag object the backend answers verbatim, so the row disappears without a
 * refetch. A rejected delete leaves the Entity untouched — the flag stays
 * listed.
 */
export const deleteFeatureFlag = async (
  name: string,
): Promise<FeatureFlagsResult> => {
  try {
    const flags = await removeFlag(name);

    store.dispatch(setFeatureFlags(flags));

    return { status: STATUS.SUCCESS };
  } catch (error) {
    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};
