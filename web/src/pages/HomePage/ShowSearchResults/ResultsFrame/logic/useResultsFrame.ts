import { useSelector } from 'react-redux';

import {
  selectGenres,
  selectPage,
  selectPageCount,
  selectSearchGenre,
  selectSearchQuery,
  selectSelectedPage,
  selectShows,
  selectTotalCount,
} from '~/store/shows';

type UseResultsFrameParams = {
  isSelectionLoad: boolean;
};

/**
 * The ResultsFrame presenter: reads the result and the applied selection from
 * the Entity and prepares every value its leaves render. During a selection
 * load the frame still shows the stored page's cards and metadata, but the
 * pagination already follows the requested page and the chips the requested
 * genre, so the new selection reads as pending on the old frame.
 */
export const useResultsFrame = ({ isSelectionLoad }: UseResultsFrameParams) => {
  const shows = useSelector(selectShows);
  const pageCount = useSelector(selectPageCount);
  const totalCount = useSelector(selectTotalCount);
  const genres = useSelector(selectGenres);
  const storedPage = useSelector(selectPage);
  const selectedPage = useSelector(selectSelectedPage);
  const genre = useSelector(selectSearchGenre);
  const queryEcho = useSelector(selectSearchQuery);

  return {
    shows,
    pageCount,
    totalCount,
    genres,
    genre,
    queryEcho,
    page: isSelectionLoad ? selectedPage : storedPage,
  };
};
