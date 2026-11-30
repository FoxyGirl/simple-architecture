import { Pagination } from '~/pages/components/Pagination';
import { ShowList } from '~/pages/components/ShowList';
import { SkeletonCards } from '~/pages/components/SkeletonCards';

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
export const ResultsFrame = () => {
  const {
    shows,
    pageCount,
    totalCount,
    genres,
    genre,
    queryEcho,
    page,
    isSelectionLoad,
    selectGenre,
    selectPage,
  } = useResultsFrame();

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
        onSelectGenre={selectGenre}
      />

      {isSelectionLoad ? (
        <SkeletonCards count={RESULTS_PER_PAGE} />
      ) : (
        <ShowList shows={shows} />
      )}

      <Pagination page={page} pageCount={pageCount} onSelectPage={selectPage} />
    </>
  );
};
