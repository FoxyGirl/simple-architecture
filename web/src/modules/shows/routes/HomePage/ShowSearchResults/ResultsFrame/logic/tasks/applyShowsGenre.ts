import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';

import { fetchShowsPage } from '~/modules/shows/routes/HomePage/logic/tasks/fetchShowsPage';

import { toRequest } from '~/utils/search-state/toRequest';

export const applyShowsGenre = async (genre: string) => {
  const search = store.getState().shows.selection.search;

  const next = {
    search,
    genre,
    page: 1,
  };

  store.dispatch(setShowsSelection(next));

  return fetchShowsPage(toRequest(next));
};
