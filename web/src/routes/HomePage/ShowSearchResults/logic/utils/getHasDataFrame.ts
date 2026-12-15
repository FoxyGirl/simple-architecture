import { STATUS } from '~/constants';

import type { ShowsResultParams } from './types';

/**
 * Whether a successful query produced a renderable results frame — at least
 * one show behind the frame, so the block keeps its data on screen.
 */
export const getHasDataFrame = ({
  status,
  totalCount,
}: ShowsResultParams): boolean => status === STATUS.SUCCESS && totalCount > 0;
