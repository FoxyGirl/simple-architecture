import clsx from 'clsx';
import { Star } from 'lucide-react';
import { memo } from 'react';

import { formatGenres } from '~/utils/show-format/formatGenres';
import { formatNetwork } from '~/utils/show-format/formatNetwork';
import { formatRating } from '~/utils/show-format/formatRating';
import { formatYear } from '~/utils/show-format/formatYear';
import type { ShowCardProps } from './types';

import { BuyTicketButton } from '../BuyTicketButton';
import { FavoriteButton } from '../FavoriteButton';
import { ShowStatusBadge } from '../ShowStatusBadge';
import { useShowCard } from './logic/useShowCard';
import { ShowDetails } from './ShowDetails';

import styles from './ShowCard.module.css';

export const ShowCard = memo((props: ShowCardProps) => {
  const { neonCard, neonTitle, canBuyTicket } = useShowCard();

  return (
    <article
      className={clsx(
        styles.card,
        { [styles.removed]: props.isRemoved },
        neonCard,
      )}
    >
      <div className={styles.poster}>
        {props.show.image ? (
          <img
            className={styles.posterImage}
            src={props.show.image.medium}
            alt=""
            loading="lazy"
          />
        ) : (
          <div className={styles.posterFallback} />
        )}

        <div className={styles.posterFade} />

        <div className={styles.badges}>
          <span className={styles.statusBadge}>
            <ShowStatusBadge status={props.show.status} />
          </span>

          <span className={styles.badgesRight}>
            {canBuyTicket && (
              <BuyTicketButton show={props.show} variant="icon" />
            )}

            <span className={styles.ratingBadge}>
              <Star className={styles.star} size={13} aria-hidden="true" />
              {formatRating(props.show.rating?.average)}
            </span>

            {(props.canFavorite ?? true) && (
              <FavoriteButton
                showName={props.show.name}
                isFavorite={props.isFavorite}
                onToggle={() => props.onToggleFavorite(props.show)}
                isPending={props.isPending}
              />
            )}
          </span>
        </div>

        <ShowDetails
          showId={props.show.id}
          showName={props.show.name}
          summary={props.show.summary}
          webChannel={props.show.webChannel}
        />
      </div>

      <div className={styles.info}>
        <h3 className={clsx(styles.title, neonTitle)}>{props.show.name}</h3>

        <div className={styles.meta}>
          <span className={styles.year}>{formatYear(props.show)}</span>
          <span className={styles.separator} />
          <span className={styles.network}>{formatNetwork(props.show)}</span>
        </div>

        <p className={styles.genres}>{formatGenres(props.show.genres)}</p>
      </div>
    </article>
  );
});

ShowCard.displayName = 'ShowCard';
