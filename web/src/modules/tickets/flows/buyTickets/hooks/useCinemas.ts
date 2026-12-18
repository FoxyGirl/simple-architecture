import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { selectCinemas, selectCinemasError } from '~/store/ticketPurchase';

import { fetchCinemas } from '../tasks/fetchCinemas';

/**
 * The catalog read shared by the flow's hall and showtime steps: the store
 * cache is the first source, so a step entered after the catalog was fetched
 * shows the halls without a second request. A cold cache runs the fetch once
 * on mount; the hook exposes the loading and failure state and a retry
 * handler, while the stored error stays in the Entity for any presenter to
 * read.
 */
export const useCinemas = () => {
  const cinemas = useSelector(selectCinemas);
  const cinemasError = useSelector(selectCinemasError);
  const [isLoading, setIsLoading] = useState(cinemas === null);

  const retry = useCallback(async () => {
    setIsLoading(true);
    await fetchCinemas().finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (cinemas !== null) return;

    // The settle callback (not the effect body) owns the state update, so a
    // StrictMode re-run cannot cascade a render from the effect itself. It
    // must not depend on the effect still being mounted: the success dispatch
    // updates `cinemas`, which re-runs this effect before the promise settles.
    void fetchCinemas().finally(() => setIsLoading(false));
  }, [cinemas]);

  return {
    cinemas,
    isLoading,
    isError: cinemasError !== null,
    errorMessage: cinemasError,
    retry,
  };
};
