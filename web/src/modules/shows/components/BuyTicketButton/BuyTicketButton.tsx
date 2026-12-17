import clsx from 'clsx';
import { Ticket } from 'lucide-react';

import styles from './BuyTicketButton.module.css';

type BuyTicketButtonProps = {
  showName: string;
  onBuyTicket: () => void;
  variant?: 'badge' | 'icon';
};

/**
 * The Buy Ticket action rendered by the show cards. The badge form carries
 * the label on the grid card; the icon form is the compact row-card control.
 * Flag gating stays with the owning card's presenter, so this component only
 * renders the action it receives.
 */
export const BuyTicketButton = ({
  showName,
  onBuyTicket,
  variant = 'badge',
}: BuyTicketButtonProps) => (
  <button
    type="button"
    className={clsx(styles.button, {
      [styles.badge]: variant === 'badge',
      [styles.icon]: variant === 'icon',
    })}
    aria-label={`Buy ticket for ${showName}`}
    onClick={onBuyTicket}
  >
    <Ticket className={styles.ticketIcon} size={14} aria-hidden="true" />
    {variant === 'badge' && <span className={styles.label}>Buy Ticket</span>}
  </button>
);
