import { memo } from 'react';
import clsx from 'clsx';
import { Ticket } from 'lucide-react';

import type { Show } from '~/types/show';

import { useBuyTicketButton } from './logic/useBuyTicketButton';

import styles from './BuyTicketButton.module.css';

type BuyTicketButtonProps = {
  show: Show;
  variant?: 'badge' | 'icon';
};

/**
 * The Buy Ticket action rendered by the show cards. The badge form carries
 * the label on the grid card; the icon form is the compact row-card control.
 * Flag gating stays with the owning card's presenter; the button itself
 * starts the purchase through its presenter.
 */
export const BuyTicketButton = memo(
  ({ show, variant = 'badge' }: BuyTicketButtonProps) => {
    const { onBuyTicket } = useBuyTicketButton({ show });

    return (
      <button
        type="button"
        className={clsx(styles.button, {
          [styles.badge]: variant === 'badge',
          [styles.icon]: variant === 'icon',
        })}
        aria-label={`Buy ticket for ${show.name}`}
        onClick={onBuyTicket}
      >
        <Ticket className={styles.ticketIcon} size={14} aria-hidden="true" />
        {variant === 'badge' && (
          <span className={styles.label}>Buy Ticket</span>
        )}
      </button>
    );
  },
);

BuyTicketButton.displayName = 'BuyTicketButton';
