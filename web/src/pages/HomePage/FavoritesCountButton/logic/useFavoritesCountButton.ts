import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

import { syncFavoritesSummary } from '~/pages/tasks/syncFavoritesSummary';
import { selectFavoritesCount, selectSessionEmail } from '~/store';

import type { FavoritesLocationState } from '../../../types';

export const useFavoritesCountButton = () => {
  const email = useSelector(selectSessionEmail);
  const count = useSelector(selectFavoritesCount);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (!email) return;

    void syncFavoritesSummary();
  }, [email]);

  const goToFavorites = () => {
    const state: FavoritesLocationState = { fromHome: `${pathname}${search}` };

    navigate('/favorites', { state });
  };

  return { goToFavorites, count, isSignedIn: email !== null };
};
