import { store } from '~/store';
import { setShowsSelection } from '~/store/shows';
import { toRequest } from '~/utils';

import { fetchShowsPage } from '../../../../logic/tasks/fetchShowsPage';

export const applyShowsGenre = async (genre: string) => {
  const search = store.getState().shows.selection.search;

  const next = {
    search,
    genre,
    page: 1,
  };

  store.dispatch(setShowsSelection(next));

  console.log('===== applyShowsGenre genre', genre);

  const result = await fetchShowsPage(toRequest(next));

  console.log('===== applyShowsGenre result', result);

  return result;
};
