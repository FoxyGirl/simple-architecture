import { toErrorMessage } from '~/api/errors';
import { buildApiUrl, requestJson } from '~/api/request';
import { STATUS } from '~/constants';
import { store } from '~/store';
import { setFeatureFlags, type FeatureFlags } from '~/store/featureFlags';

import type { FeatureFlagsResult } from './types';

/** The read operation of this Task: the public full flag list. */
const fetchFlags = (): Promise<FeatureFlags> =>
  requestJson<FeatureFlags>(buildApiUrl('/api/feature-flags'));

/**
 * The feature-flags load Task: fetches the full flag object through the
 * request layer and stores the backend payload verbatim in the feature-flags
 * Entity. A failure leaves the Entity untouched so a later retry starts from
 * the last good list.
 */
export const fetchFeatureFlags = async (): Promise<FeatureFlagsResult> => {
  try {
    const flags = await fetchFlags();

    store.dispatch(setFeatureFlags(flags));

    return { status: STATUS.SUCCESS };
  } catch (error) {
    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};
