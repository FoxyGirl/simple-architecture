import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';
import { toRequest } from '~/utils';

import { fetchShowsPage } from '~/pages/HomePage/logic/tasks/fetchShowsPage';

export const applyShowsPage = async (page: number) => {
  const selection = store.getState().shows.selection;

  const next = {
    ...selection,
    page,
  };

  // The store's URL mirror listener follows the selection dispatch.
  store.dispatch(setShowsSelection(next));

  return fetchShowsPage(toRequest(next));
};
