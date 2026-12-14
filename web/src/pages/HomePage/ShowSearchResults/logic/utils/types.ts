import type { SearchStatus } from '../../../types';

/** The shows result state: the query-level status and the backend total count. */
export type ShowsResultParams = {
  status: SearchStatus;
  totalCount: number;
};
