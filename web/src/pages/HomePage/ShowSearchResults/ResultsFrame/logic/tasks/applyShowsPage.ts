import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';
import { toRequest } from '~/utils';

import { fetchShowsPage } from '../../../../logic/tasks/fetchShowsPage';

export const applyShowsPage = async (page: number) => {
  const selection = store.getState().shows.selection;

  const next = {
    ...selection,
    page,
  };

  store.dispatch(setShowsSelection(next));

  console.log('===== applyShowsGenre page', page);

  const result = await fetchShowsPage(toRequest(next));

  console.log('===== applyShowsGenre result', result);

  return result;
};
