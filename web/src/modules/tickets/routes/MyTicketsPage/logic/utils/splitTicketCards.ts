import type { TicketCardModel } from '../../types';

/** The page's two card lists: the upcoming visits and the past visits. */
export type TicketCardSplit = {
  upcomingCards: TicketCardModel[];
  pastCards: TicketCardModel[];
};

/**
 * Splits the prepared cards by their `isPast` stamp: upcoming visits keep
 * the server order (soonest first) and past visits are reversed, so the
 * history reads most recent first.
 */
export const splitTicketCards = (
  ticketCards: TicketCardModel[],
): TicketCardSplit => ({
  upcomingCards: ticketCards.filter((card) => !card.isPast),
  pastCards: ticketCards.filter((card) => card.isPast).reverse(),
});
