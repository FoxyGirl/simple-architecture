import { memo } from 'react';
import { Ticket } from 'lucide-react';

import { useMyTicketsPage } from './logic/useMyTicketsPage';
import { TicketCard } from './TicketCard';

import styles from './MyTicketsPage.module.css';

/**
 * The My Tickets page: the signed-in user's upcoming visits as ticket cards,
 * a muted note when every visit already happened, the past visits section
 * below it, the empty state for a fresh account and the retryable failure
 * panel. The presenter owns the fetch and every prepared flag; the View only
 * composes them.
 */
export const MyTicketsPage = memo(() => {
  const {
    subhead,
    upcomingCards,
    pastCards,
    hasTickets,
    hasUpcoming,
    hasPast,
    isLoading,
    isError,
    isEmpty,
    errorMessage,
    onRetry,
    onBrowseShows,
  } = useMyTicketsPage();

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <p className={styles.overline}>MY TICKETS · UPCOMING</p>
        <h1 className={styles.title}>Upcoming visits</h1>
        <p className={styles.subhead}>{subhead}</p>
      </header>

      {isLoading && (
        <p className={styles.status} role="status">
          Loading tickets…
        </p>
      )}

      {isError && (
        <div className={styles.error} role="alert">
          <p className={styles.errorText}>{errorMessage}</p>
          <button type="button" className={styles.retry} onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {isEmpty && (
        <div className={styles.empty} aria-live="polite">
          <p className={styles.emptyOverline}>
            <span className={styles.emptyDot} aria-hidden="true" />
            STATE · EMPTY
          </p>

          <span className={styles.emptyIconDisc}>
            <Ticket size={34} aria-hidden="true" />
          </span>

          <h2 className={styles.emptyTitle}>No tickets yet.</h2>
          <p className={styles.emptyText}>
            Buy a ticket for any show and your upcoming visits will appear here.
          </p>

          <button
            type="button"
            className={styles.browseButton}
            onClick={onBrowseShows}
          >
            <Ticket size={15} aria-hidden="true" />
            Browse shows
          </button>
        </div>
      )}

      {hasUpcoming && (
        <div className={styles.tickets}>
          {upcomingCards.map((ticket) => (
            <TicketCard key={ticket.id} {...ticket} />
          ))}
        </div>
      )}

      {hasTickets && !hasUpcoming && (
        <p className={styles.sectionNote}>
          No upcoming visits left — your past visits are below.
        </p>
      )}

      {hasPast && (
        <section className={styles.pastSection}>
          <h2 className={styles.sectionTitle}>Past visits</h2>

          <div className={styles.tickets}>
            {pastCards.map((ticket) => (
              <TicketCard key={ticket.id} {...ticket} />
            ))}
          </div>
        </section>
      )}
    </section>
  );
});

MyTicketsPage.displayName = 'MyTicketsPage';
