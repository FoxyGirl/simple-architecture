import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';
import { toRequest } from '~/utils/search-state/toRequest';

import { fetchShowsPage } from '~/modules/shows/routes/HomePage/logic/tasks/fetchShowsPage';

export const applyShowsPage = async (page: number) => {
  const selection = store.getState().shows.selection;

  const next = {
    ...selection,
    page,
  };

  store.dispatch(setShowsSelection(next));

  return fetchShowsPage(toRequest(next));
};
