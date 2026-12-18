import { useSelector } from 'react-redux';

import {
  selectSearchGenre,
  selectSearchQuery,
  selectTotalCount,
} from '~/store/shows';

import { pluralize } from '~/utils/pluralize';

import { ALL_GENRES } from '../../constants';

/**
 * The results-head presenter: it reads the served result and the applied
 * selection from the Entity itself, so its host frame no longer relays that
 * store data, and prepares the count and echo labels the head renders.
 */
export const useResultsHead = () => {
  const totalCount = useSelector(selectTotalCount);
  const genre = useSelector(selectSearchGenre);
  const queryEcho = useSelector(selectSearchQuery);

  const showWord = pluralize(totalCount, 'show');
  const countLabel = `${totalCount} ${showWord} found`;
  const compactCountLabel = `${totalCount} ${showWord}`;
  const resultsEcho = {
    query: `for “${queryEcho}”`,
    filter: genre === ALL_GENRES ? null : `filtered by ${genre}`,
  };

  return { countLabel, compactCountLabel, resultsEcho };
};
