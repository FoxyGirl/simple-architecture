import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';
import { toRequest } from '~/utils';

import { syncSelectionToUrl } from '~/pages/HomePage/logic/tasks/syncSelectionToUrl';
import { fetchShowsPage } from '~/pages/HomePage/logic/tasks/fetchShowsPage';

export const applyShowsGenre = async (genre: string) => {
  const search = store.getState().shows.selection.search;

  const next = {
    search,
    genre,
    page: 1,
  };

  store.dispatch(setShowsSelection(next));
  syncSelectionToUrl(next);

  return fetchShowsPage(toRequest(next));
};
