import { memo } from 'react';

import { RESULTS_PER_PAGE } from '../constants';

import { SkeletonCards } from '~/modules/shows/components/SkeletonCards';
import { SkeletonFilter } from './SkeletonFilter';
import { SkeletonHead } from './SkeletonHead';
import { SkeletonPagination } from './SkeletonPagination';

/** The whole results block, for a load that invalidates it (a new search). */
export const Skeleton = memo(() => (
  <>
    <SkeletonHead />
    <SkeletonFilter />
    <SkeletonCards count={RESULTS_PER_PAGE} />
    <SkeletonPagination />
  </>
));

Skeleton.displayName = 'Skeleton';
