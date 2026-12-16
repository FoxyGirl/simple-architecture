import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { syncFavoritesSummary } from '../../../../tasks/syncFavoritesSummary';
import { selectSessionEmail } from '~/store/session';
import { selectFavoritesCount } from '~/store/favorites';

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
