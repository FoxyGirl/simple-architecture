import { useSelector } from 'react-redux';

import { selectGenres, selectSearchGenre } from '~/store/shows';

import { ALL_GENRES } from '../../constants';

/**
 * The genre-filter presenter: it reads the query's genres and the applied
 * genre from the Entity itself and prepares the chip row the View maps.
 */
export const useGenreFilter = () => {
  const genres = useSelector(selectGenres);
  const activeGenre = useSelector(selectSearchGenre);

  return {
    chips: [ALL_GENRES, ...genres],
    activeGenre,
  };
};
