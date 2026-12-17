import { memo } from 'react';
import clsx from 'clsx';
import { ChevronRight, Star } from 'lucide-react';

import type { Show } from '~/types/show';

import { formatNetwork } from '~/utils/show-format/formatNetwork';
import { formatRating } from '~/utils/show-format/formatRating';
import { formatYear } from '~/utils/show-format/formatYear';
import { BuyTicketButton } from '../BuyTicketButton';
import { FavoriteButton } from '../FavoriteButton';
import { ShowStatusBadge } from '../ShowStatusBadge';

import { useShowRowCard } from './logic/useShowRowCard';

import styles from './ShowRowCard.module.css';

type ShowRowCardProps = {
  show: Show;
  isFavorite: boolean;
  onToggleFavorite: (show: Show) => void;
  onBuyTicket?: (show: Show) => void;
  isRemoved?: boolean;
  isPending?: boolean;
  canFavorite?: boolean;
};

export const ShowRowCard = memo(
  ({
    show,
    isFavorite,
    onToggleFavorite,
    onBuyTicket,
    isRemoved = false,
    isPending = false,
    canFavorite = true,
  }: ShowRowCardProps) => {
    const { neonRow, neonTitle, canBuyTicket } = useShowRowCard();

    return (
      <article
        className={clsx(styles.row, { [styles.removed]: isRemoved }, neonRow)}
      >
        <div className={styles.poster}>
          {show.image ? (
            <img
              className={styles.posterImage}
              src={show.image.medium}
              alt=""
              loading="lazy"
            />
          ) : (
            <div className={styles.posterFallback} />
          )}
        </div>

        <div className={styles.info}>
          <h3 className={clsx(styles.title, neonTitle)}>{show.name}</h3>

          <p className={styles.meta}>
            {formatYear(show)} · {formatNetwork(show)}
          </p>

          <p className={styles.genres}>{show.genres.join(' · ')}</p>

          <div className={styles.ratingRow}>
            <span className={styles.rating}>
              <Star className={styles.star} size={11} aria-hidden="true" />
              {formatRating(show.rating?.average)}
            </span>

            <span className={styles.status}>
              <ShowStatusBadge status={show.status} />
            </span>
          </div>
        </div>

        {canBuyTicket && (
          <BuyTicketButton
            showName={show.name}
            variant="icon"
            onBuyTicket={() => onBuyTicket?.(show)}
          />
        )}

        {canFavorite && (
          <FavoriteButton
            showName={show.name}
            isFavorite={isFavorite}
            onToggle={() => onToggleFavorite(show)}
            isPending={isPending}
          />
        )}

        <ChevronRight className={styles.chevron} size={16} aria-hidden="true" />
      </article>
    );
  },
);

ShowRowCard.displayName = 'ShowRowCard';
