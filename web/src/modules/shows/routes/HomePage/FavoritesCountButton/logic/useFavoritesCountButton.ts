import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { selectFavoritesCount } from '~/store/favorites';
import { selectSessionEmail } from '~/store/session';

import { syncFavoritesSummary } from '../../../../tasks/syncFavoritesSummary';

export const useFavoritesCountButton = () => {
  const email = useSelector(selectSessionEmail);
  const count = useSelector(selectFavoritesCount);
  const navigate = useNavigate();

  useEffect(() => {
    if (!email) return;

    void syncFavoritesSummary();
  }, [email]);

  const goToFavorites = () => {
    navigate('/favorites');
  };

  return { goToFavorites, count, isSignedIn: email !== null };
};
