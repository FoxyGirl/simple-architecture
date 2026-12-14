import { memo } from 'react';
import { Heart } from 'lucide-react';

import { pluralize } from '~/utils/pluralize';

import { useFavoritesCountButton } from './logic/useFavoritesCountButton';

import styles from './FavoritesCountButton.module.css';

const SIGN_IN_PROMPT =
  'Please sign in to add your favorite shows to your Favorites list and keep track of the ones you love!';

export const FavoritesCountButton = memo(() => {
  const { goToFavorites, count, isSignedIn } = useFavoritesCountButton();

  if (!isSignedIn) {
    return <p className={styles.prompt}>{SIGN_IN_PROMPT}</p>;
  }

  return (
    <button
      type="button"
      className={styles.button}
      aria-label={`View favorites (${count})`}
      onClick={goToFavorites}
    >
      <Heart
        className={styles.icon}
        size={15}
        aria-hidden="true"
        fill="currentColor"
      />
      <span className={styles.count}>{count}</span>
      <span className={styles.label}>{pluralize(count, 'favorite')}</span>
    </button>
  );
});

FavoritesCountButton.displayName = 'FavoritesCountButton';
