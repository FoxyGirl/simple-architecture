import { memo } from 'react';
import { Armchair, Clock, MapPin } from 'lucide-react';

import type { TicketCardModel } from '../types';

import styles from './TicketCard.module.css';

/**
 * One purchased ticket: the show poster and title, the confirmed marker, the
 * hall, showtime and seats, plus the ticket code and purchase date. Every
 * value arrives prepared from the page presenter.
 */
export const TicketCard = memo(
  ({
    showName,
    posterUrl,
    hallName,
    showtimeLabel,
    seatLabel,
    code,
    purchasedLabel,
  }: TicketCardModel) => (
    <article className={styles.card}>
      <div className={styles.poster}>
        {posterUrl !== null ? (
          <img
            className={styles.posterImage}
            src={posterUrl}
            alt=""
            loading="lazy"
          />
        ) : (
          <div className={styles.posterFallback} />
        )}
      </div>

      <div className={styles.info}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>{showName}</h2>

          <span className={styles.confirmed}>
            <span className={styles.confirmedDot} aria-hidden="true" />
            Confirmed
          </span>
        </div>

        <div className={styles.metaRow}>
          <span className={styles.metaItem}>
            <MapPin className={styles.metaIcon} size={14} aria-hidden="true" />
            {hallName}
          </span>

          <span className={styles.metaItem}>
            <Clock className={styles.metaIcon} size={14} aria-hidden="true" />
            {showtimeLabel}
          </span>

          <span className={styles.metaItem}>
            <Armchair
              className={styles.metaIcon}
              size={14}
              aria-hidden="true"
            />
            {seatLabel}
          </span>
        </div>
      </div>

      <div className={styles.rightCol}>
        <span className={styles.code}>{code}</span>
        <span className={styles.purchased}>{purchasedLabel}</span>
      </div>
    </article>
  ),
);

TicketCard.displayName = 'TicketCard';
