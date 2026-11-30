import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';
import { toRequest } from '~/utils';

import { fetchShowsPage } from '~/pages/HomePage/logic/tasks/fetchShowsPage';

export const applyShowsGenre = async (genre: string) => {
  const search = store.getState().shows.selection.search;

  const next = {
    search,
    genre,
    page: 1,
  };

  // The store's URL mirror listener follows the selection dispatch.
  store.dispatch(setShowsSelection(next));

  return fetchShowsPage(toRequest(next));
};
