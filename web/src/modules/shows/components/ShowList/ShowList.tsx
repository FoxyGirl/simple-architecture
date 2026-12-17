import { memo } from 'react';

import { useIsDesktop } from '~/libs/breakpointManager';

import { ShowCard } from '../ShowCard';
import { ShowRowCard } from '../ShowRowCard';

import type { ShowListProps } from './types';

import { useShowList } from './logic/useShowList';

import styles from './ShowList.module.css';

const neverRemoved = () => false;

export const ShowList = memo((props: ShowListProps) => {
  const { shows, isRemoved = neverRemoved } = props;
  const { canFavorite, isFavorite, isPending, toggleFavorite } =
    useShowList(props);

  const isDesktop = useIsDesktop();

  return (
    <div className={styles.list}>
      {shows.map((show) =>
        isDesktop ? (
          <ShowCard
            key={show.id}
            show={show}
            canFavorite={canFavorite}
            isFavorite={isFavorite(show.id)}
            isRemoved={isRemoved(show.id)}
            isPending={isPending(show.id)}
            onToggleFavorite={toggleFavorite}
            onBuyTicket={props.onBuyTicket}
          />
        ) : (
          <ShowRowCard
            key={show.id}
            show={show}
            canFavorite={canFavorite}
            isFavorite={isFavorite(show.id)}
            isRemoved={isRemoved(show.id)}
            isPending={isPending(show.id)}
            onToggleFavorite={toggleFavorite}
            onBuyTicket={props.onBuyTicket}
          />
        ),
      )}
    </div>
  );
});

ShowList.displayName = 'ShowList';
