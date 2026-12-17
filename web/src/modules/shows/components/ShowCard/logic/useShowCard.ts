import { useFeatureFlag } from '~/libs/featureFlags';

import { getNeonClasses } from '~/modules/shows/components/NeonCardsStyles';

/**
 * The ShowCard presenter: the neon and Buy Ticket flags are live stream
 * values, so the card reads them here and receives prepared class names and
 * the prepared toggle. The View never touches a flag or the gateway itself.
 */
export const useShowCard = () => {
  const isNeonCardsEnabled = useFeatureFlag('isNeonCardsEnabled');
  const { neonCard, neonTitle } = getNeonClasses(isNeonCardsEnabled);
  const canBuyTicket = useFeatureFlag('isBuyTicketEnabled');

  return { neonCard, neonTitle, canBuyTicket };
};
