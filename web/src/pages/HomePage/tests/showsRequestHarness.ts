import { act, renderHook } from '@testing-library/react';

import type { SearchPage } from '~/types';
import type { SearchState } from '~/utils';

import { useShowsRequest } from '../logic/useShowsRequest';

export const page = (genres: string[]): SearchPage => ({
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
  genres,
});

export const office: SearchState = {
  search: 'office',
  genre: 'All genres',
  page: 1,
};

export const renderShowsRequest = (startsWithLoading = false) =>
  renderHook(() => useShowsRequest(startsWithLoading));

export const runSelection = async (
  result: { current: ReturnType<typeof useShowsRequest> },
  next: SearchState,
) => {
  await act(async () => {
    result.current.runRequest(next);
  });
};
