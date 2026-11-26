import { Pagination } from '~/pages/components/Pagination';
import { ShowList } from '~/pages/components/ShowList';
import { SkeletonCards } from '~/pages/components/SkeletonCards';

import { RESULTS_PER_PAGE } from '../constants';
import { GenreFilter } from '../GenreFilter';
import { ResultsHead } from '../ResultsHead';

import { useResultsFrame } from './logic/useResultsFrame';

type ResultsFrameProps = {
  isSelectionLoad: boolean;
  onGenreSelect: (genre: string) => void;
  onPageSelect: (page: number) => void;
};
/**
 * The stable frame of a loaded result: head, genre filter, cards and
 * pagination. The frame reads the result and the applied selection from the
 * Entity itself; during a selection load the head, the chips (with the new
 * genre already pressed) and the pagination stay on the stored page, and only
 * the cards are replaced by skeletons.
 */
export const ResultsFrame = ({
  isSelectionLoad,
  onGenreSelect,
  onPageSelect,
}: ResultsFrameProps) => {
  const { shows, pageCount, totalCount, genres, genre, queryEcho, page } =
    useResultsFrame({ isSelectionLoad });

  return (
    <>
      <ResultsHead
        totalCount={totalCount}
        genre={genre}
        queryEcho={queryEcho}
      />

      <GenreFilter
        genres={genres}
        activeGenre={genre}
        onSelectGenre={onGenreSelect}
      />

      {isSelectionLoad ? (
        <SkeletonCards count={RESULTS_PER_PAGE} />
      ) : (
        <ShowList shows={shows} />
      )}

      <Pagination
        page={page}
        pageCount={pageCount}
        onSelectPage={onPageSelect}
      />
    </>
  );
};
