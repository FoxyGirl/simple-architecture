import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { setFeatureFlags, type FeatureFlags } from '~/store/featureFlags';

import type { FeatureFlagsResult } from '~/modules/admin/routes/AdminPage/logic/tasks/types';

import { STATUS } from '~/constants';

/** The write operation of this Task: set one existing flag's value. */
const setFlagValue = (name: string, value: boolean): Promise<FeatureFlags> =>
  requestJson<FeatureFlags>(`/api/feature-flags/${encodeURIComponent(name)}`, {
    method: 'PATCH',
    body: { value },
  });

/**
 * The flag-value Task: sends the next boolean value of an existing flag and
 * stores the full flag object the backend answers verbatim, so the list
 * updates without a refetch. A rejected write leaves the Entity untouched —
 * the checkbox keeps the server-side value.
 */
export const toggleFeatureFlag = async (
  name: string,
  value: boolean,
): Promise<FeatureFlagsResult> => {
  try {
    const flags = await setFlagValue(name, value);

    store.dispatch(setFeatureFlags(flags));

    return { status: STATUS.SUCCESS };
  } catch (error) {
    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};
