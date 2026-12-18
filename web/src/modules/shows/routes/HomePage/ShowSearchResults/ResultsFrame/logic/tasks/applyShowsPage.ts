import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';

import { fetchShowsPage } from '~/modules/shows/routes/HomePage/logic/tasks/fetchShowsPage';

import { toRequest } from '~/utils/search-state/toRequest';

export const applyShowsPage = async (page: number) => {
  const selection = store.getState().shows.selection;

  const next = {
    ...selection,
    page,
  };

  store.dispatch(setShowsSelection(next));

  return fetchShowsPage(toRequest(next));
};
