import { useSelector } from 'react-redux';

import {
  selectSearchGenre,
  selectSearchQuery,
  selectTotalCount,
} from '~/store/shows';

import { buildResultsHeadLabels } from './utils/buildResultsHeadLabels';

/**
 * The results-head presenter: it reads the served result and the applied
 * selection from the Entity itself, so its host frame no longer relays that
 * store data, and prepares the count and echo labels the head renders.
 */
export const useResultsHead = () => {
  const totalCount = useSelector(selectTotalCount);
  const genre = useSelector(selectSearchGenre);
  const queryEcho = useSelector(selectSearchQuery);

  return buildResultsHeadLabels({ totalCount, genre, queryEcho });
};
