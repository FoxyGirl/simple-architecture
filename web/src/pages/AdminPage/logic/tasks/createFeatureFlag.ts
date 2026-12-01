import { toErrorMessage } from '~/api/errors';
import { buildApiUrl, requestJson } from '~/api/request';
import { STATUS } from '~/constants';
import { store } from '~/store';
import { setFeatureFlags, type FeatureFlags } from '~/store/featureFlags';

import type { FeatureFlagsResult } from './types';

/** The write operation of this Task: add a flag with its initial value. */
const addFlag = (name: string, value: boolean): Promise<FeatureFlags> =>
  requestJson<FeatureFlags>(buildApiUrl('/api/feature-flags'), {
    method: 'POST',
    body: { name, value },
  });

/**
 * The feature-flag creation Task: submits the name and initial value and
 * stores the full flag object the backend answers verbatim, so the new flag
 * appears without a refetch. A rejected write (e.g. 409 for a duplicate name)
 * leaves the Entity untouched.
 */
export const createFeatureFlag = async (
  name: string,
  value: boolean,
): Promise<FeatureFlagsResult> => {
  try {
    const flags = await addFlag(name, value);

    store.dispatch(setFeatureFlags(flags));

    return { status: STATUS.SUCCESS };
  } catch (error) {
    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};
