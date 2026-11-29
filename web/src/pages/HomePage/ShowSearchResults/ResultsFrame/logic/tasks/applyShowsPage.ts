import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';
import { toRequest } from '~/utils';

import { syncSelectionToUrl } from '~/pages/HomePage/logic/tasks/syncSelectionToUrl';
import { fetchShowsPage } from '~/pages/HomePage/logic/tasks/fetchShowsPage';

export const applyShowsPage = async (page: number) => {
  const selection = store.getState().shows.selection;

  const next = {
    ...selection,
    page,
  };

  store.dispatch(setShowsSelection(next));
  syncSelectionToUrl(next);

  return fetchShowsPage(toRequest(next));
};
