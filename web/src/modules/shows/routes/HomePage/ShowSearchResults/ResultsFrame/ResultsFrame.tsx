import { memo } from 'react';

import { Pagination } from '~/modules/shows/components/Pagination';
import { ShowList } from '~/modules/shows/components/ShowList';
import { SkeletonCards } from '~/modules/shows/components/SkeletonCards';
import type { Show } from '~/types/show';

import { RESULTS_PER_PAGE } from '../constants';
import { GenreFilter } from '../GenreFilter';
import { ResultsHead } from '../ResultsHead';

import { useResultsFrame } from './logic/useResultsFrame';

/**
 * The stable frame of a loaded result: head, genre filter, cards and
 * pagination. The frame reads the result and the applied selection from the
 * Entity itself and owns the genre/page selection loads: during one of them
 * the head, the chips (with the new genre already pressed) and the pagination
 * stay on the requested page, and only the cards are replaced by skeletons.
 */
type ResultsFrameProps = {
  onBuyTicket: (show: Show) => void;
};

export const ResultsFrame = memo(({ onBuyTicket }: ResultsFrameProps) => {
  const { shows, pageCount, page, isSelectionLoad, selectGenre, selectPage } =
    useResultsFrame();

  return (
    <>
      <ResultsHead />

      <GenreFilter onSelectGenre={selectGenre} />

      {isSelectionLoad ? (
        <SkeletonCards count={RESULTS_PER_PAGE} />
      ) : (
        <ShowList shows={shows} onBuyTicket={onBuyTicket} />
      )}

      <Pagination page={page} pageCount={pageCount} onSelectPage={selectPage} />
    </>
  );
});

ResultsFrame.displayName = 'ResultsFrame';
