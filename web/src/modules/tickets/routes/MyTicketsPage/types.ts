/** One purchase prepared for the My Tickets card list. */
export type TicketCardModel = {
  id: string;
  showName: string;
  posterUrl: string | null;
  hallName: string;
  showtimeLabel: string;
  seatLabel: string;
  code: string;
  purchasedLabel: string;
};
