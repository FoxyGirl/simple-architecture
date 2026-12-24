import { pluralize } from '~/utils/pluralize';

import { ALL_GENRES } from '../../../constants';

export type ResultsHeadLabelsParams = {
  totalCount: number;
  genre: string;
  queryEcho: string;
};

/** The count and echo labels the results head renders. */
export type ResultsHeadLabels = {
  countLabel: string;
  compactCountLabel: string;
  resultsEcho: {
    query: string;
    filter: string | null;
  };
};

/**
 * Prepares every label of the results head: the full and the compact count
 * sentences with the pluralized show word, plus the echo of the applied
 * query and genre filter — the filter echo stays null while the search
 * covers all genres.
 */
export const buildResultsHeadLabels = ({
  totalCount,
  genre,
  queryEcho,
}: ResultsHeadLabelsParams): ResultsHeadLabels => {
  const showWord = pluralize(totalCount, 'show');

  return {
    countLabel: `${totalCount} ${showWord} found`,
    compactCountLabel: `${totalCount} ${showWord}`,
    resultsEcho: {
      query: `for “${queryEcho}”`,
      filter: genre === ALL_GENRES ? null : `filtered by ${genre}`,
    },
  };
};
