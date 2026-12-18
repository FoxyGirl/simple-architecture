import { useCallback, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { trackGenreFilterChange, trackPageChange } from '~/libs/analytics';

import {
  selectPage as selectServedPage,
  selectPageCount,
  selectSearchState,
  selectShows,
} from '~/store/shows';

import { applyShowsGenre } from './tasks/applyShowsGenre';
import { applyShowsPage } from './tasks/applyShowsPage';

/**
 * The ResultsFrame presenter: reads the served result and the applied
 * selection from the Entity and prepares every value its leaves render. The
 * header and the genre filter read the rest of that store data from their own
 * presenters, so the frame no longer relays it. The frame also owns the
 * selection loads — a genre or page change is an imperative async function
 * over its Task, the plain-function shape the Favorites page uses: the Task
 * reads the rest of the applied selection from the store itself, so the
 * handler passes only the changed value and keeps the in-flight flag locally.
 * During such a load the frame still shows the stored page's cards and
 * metadata, but the pagination already follows the requested page and the
 * chips the requested genre, so the new selection reads as pending on the
 * old frame.
 */
export const useResultsFrame = () => {
  const selection = useSelector(selectSearchState);
  const shows = useSelector(selectShows);
  const pageCount = useSelector(selectPageCount);
  const storedPage = useSelector(selectServedPage);

  const [isSelectionLoad, setIsSelectionLoad] = useState(false);
  // The newest run owns the flag: a superseded run settles without clearing
  // the loading state the newer run already set.
  const runIdRef = useRef(0);

  const selectPage = useCallback(
    async (nextPage: number) => {
      if (nextPage === selection.page) return;

      trackPageChange(nextPage);

      const runId = ++runIdRef.current;

      setIsSelectionLoad(true);
      await applyShowsPage(nextPage);

      if (runId !== runIdRef.current) return;

      setIsSelectionLoad(false);
    },
    [selection.page],
  );

  const selectGenre = useCallback(
    async (nextGenre: string) => {
      if (nextGenre === selection.genre) return;

      trackGenreFilterChange(nextGenre);

      const runId = ++runIdRef.current;

      setIsSelectionLoad(true);
      await applyShowsGenre(nextGenre);

      if (runId !== runIdRef.current) return;

      setIsSelectionLoad(false);
    },
    [selection.genre],
  );

  return {
    shows,
    pageCount,
    page: isSelectionLoad ? selection.page : storedPage,
    isSelectionLoad,
    selectGenre,
    selectPage,
  };
};
