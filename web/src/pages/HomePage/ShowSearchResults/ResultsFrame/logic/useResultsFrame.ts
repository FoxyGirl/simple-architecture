import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import {
  selectGenres,
  selectPage as selectServedPage,
  selectPageCount,
  selectSearchGenre,
  selectSearchQuery,
  selectSearchState,
  selectShows,
  selectTotalCount,
} from '~/store/shows';
import { withGenre, withPage, type SearchState } from '~/utils';

import { applySearchState } from '../../../logic/tasks/applySearchState';

/**
 * The ResultsFrame presenter: reads the result and the applied selection from
 * the Entity and prepares every value its leaves render. It also owns the
 * selection loads of the frame — a genre or page change runs the selection
 * Task and keeps only the in-flight flag locally, the plain-function shape the
 * Favorites page uses. During such a load the frame still shows the stored
 * page's cards and metadata, but the pagination already follows the requested
 * page and the chips the requested genre, so the new selection reads as
 * pending on the old frame.
 */
export const useResultsFrame = () => {
  const selection = useSelector(selectSearchState);
  const shows = useSelector(selectShows);
  const pageCount = useSelector(selectPageCount);
  const totalCount = useSelector(selectTotalCount);
  const genres = useSelector(selectGenres);
  const storedPage = useSelector(selectServedPage);
  const genre = useSelector(selectSearchGenre);
  const queryEcho = useSelector(selectSearchQuery);

  const [isSelectionLoad, setIsSelectionLoad] = useState(false);
  // The newest run owns the flag: a superseded run settles without clearing
  // the loading state the newer run already set.
  const runIdRef = useRef(0);

  async function runSelection(next: SearchState): Promise<void> {
    const runId = ++runIdRef.current;

    setIsSelectionLoad(true);

    await applySearchState(next);

    if (runId !== runIdRef.current) return;

    setIsSelectionLoad(false);
  }

  const selectPage = (nextPage: number) => {
    if (nextPage === selection.page) return;

    void runSelection(withPage(selection, nextPage));
  };

  const selectGenre = (nextGenre: string) => {
    if (nextGenre === selection.genre) return;

    void runSelection(withGenre(selection, nextGenre));
  };

  return {
    shows,
    pageCount,
    totalCount,
    genres,
    genre,
    queryEcho,
    page: isSelectionLoad ? selection.page : storedPage,
    isSelectionLoad,
    selectGenre,
    selectPage,
  };
};
