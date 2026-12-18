import { useSelector } from 'react-redux';

import {
  selectGenresError,
  selectShowsError,
  selectTotalCount,
} from '~/store/shows';

import type { SearchStatus } from '../../types';
import { getHasDataFrame } from './utils/getHasDataFrame';
import { getIsEmptyResponse } from './utils/getIsEmptyResponse';

import { STATUS } from '~/constants';

type ShowSearchResultsDataParams = {
  status: SearchStatus;
};

/**
 * The ShowSearchResults presenter: the shows themselves are Entity data read
 * through its selectors — the Entity keeps the last successful page while a
 * query loads, so the results block only echoes the data of a successful
 * status. The error panel shows either failure region of a query-level run:
 * the page fetch or the genre-list fetch that runs alongside it. Selection
 * loads (genre/page) are owned by the ResultsFrame subtree,
 * which keeps its own frame on screen and skeletonizes only the cards, so they
 * never reach this component: `hasDataFrame` is the render gate for that subtree.
 */
export const useShowSearchResults = ({
  status,
}: ShowSearchResultsDataParams) => {
  const totalCount = useSelector(selectTotalCount);
  const showsError = useSelector(selectShowsError);
  const genresError = useSelector(selectGenresError);
  const errorMessage = showsError ?? genresError;

  const isIdle = status === STATUS.IDLE;
  const isLoading = status === STATUS.LOADING;
  const isError = status === STATUS.ERROR;

  const showsResultState = { status, totalCount };
  const hasDataFrame = getHasDataFrame(showsResultState);
  const isEmptyResponse = getIsEmptyResponse(showsResultState);

  return {
    hasDataFrame,
    isLoading,
    isError,
    isEmptyResponse,
    isIdle,
    errorMessage,
  };
};
