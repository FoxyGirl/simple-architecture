import { useCallback, useMemo, useState } from 'react';

import { useFavoriteToggle } from '~/modules/shows/hooks/useFavoriteToggle';

import { getIdsWith } from '~/modules/shows/utils/getIdsWith';
import { getIdsWithout } from '~/modules/shows/utils/getIdsWithout';
import type { Show } from '~/types/show';
import type { RemovedMarking } from '../types';

/**
 * The soft-removal aspect of the Favorites page presenter: the backend stays
 * the list's source of truth, so a toggle never refetches the page — the
 * removed ids are view state of the current fetched shows. The marking
 * carries the shows array it was made against, so every fresh fetch (a page
 * change, a re-visit or a reload) invalidates it automatically. The shared
 * toggle aspect runs the Task and owns the toasts; it reports the card's
 * previous state at click time, so the marking flips optimistically and
 * reverts through the failure callback, at Presenter level. The handlers it
 * exposes are stable for a given marking, so the list and its cards can
 * memoize.
 */
export const useSoftRemoval = (shows: Show[]) => {
  const [marking, setMarking] = useState<RemovedMarking>({ shows, ids: [] });
  const removedIds = useMemo(
    () => (marking.shows === shows ? marking.ids : []),
    [marking, shows],
  );

  const isRemoved = useCallback(
    (showId: number) => removedIds.includes(showId),
    [removedIds],
  );
  const isFavorite = useCallback(
    (showId: number) => !removedIds.includes(showId),
    [removedIds],
  );

  const updateRemovedIds = useCallback(
    (update: (ids: number[]) => number[]) =>
      setMarking((current) => ({ shows, ids: update(current.ids) })),
    [shows],
  );

  const markRemoved = useCallback(
    (show: Show, wasFavorite: boolean) => {
      updateRemovedIds((ids) =>
        wasFavorite
          ? getIdsWith({ ids, id: show.id })
          : getIdsWithout({ ids, id: show.id }),
      );
    },
    [updateRemovedIds],
  );

  const revertRemoval = useCallback(
    (show: Show, wasFavorite: boolean) => {
      updateRemovedIds((ids) =>
        wasFavorite
          ? getIdsWithout({ ids, id: show.id })
          : getIdsWith({ ids, id: show.id }),
      );
    },
    [updateRemovedIds],
  );

  const toggleFavorite = useFavoriteToggle({
    isFavorite,
    onToggled: markRemoved,
    onToggleFailed: revertRemoval,
  });

  return { isFavorite, isRemoved, toggleFavorite };
};
