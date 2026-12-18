import type { ShowsResultParams } from './types';

import { STATUS } from '~/constants';

/**
 * Whether a successful query returned no shows — the empty panel's gate. A
 * loading, idle or failed status is never empty; those branches own their
 * panels.
 */
export const getIsEmptyResponse = ({
  status,
  totalCount,
}: ShowsResultParams): boolean => status === STATUS.SUCCESS && totalCount === 0;
