import { store } from '~/store';
import { resetTicketPurchaseDraft } from '~/store/ticketPurchase';

/**
 * Drops the finished (or abandoned) purchase draft after the summary step
 * settles; the fetched catalog cache stays, so a new purchase starts with
 * the halls already loaded.
 */
export const resetPurchaseDraft = (): void => {
  store.dispatch(resetTicketPurchaseDraft());
};
