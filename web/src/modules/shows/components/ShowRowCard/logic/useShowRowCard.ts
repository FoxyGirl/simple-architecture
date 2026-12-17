import { useFeatureFlag } from '~/libs/featureFlags';

import { getNeonClasses } from '~/modules/shows/components/NeonCardsStyles';

/**
 * The ShowRowCard presenter: the neon and Buy Ticket flags are live stream
 * values, so the row reads them here and receives prepared class names and
 * the prepared toggle. The View never touches a flag or the gateway itself.
 */
export const useShowRowCard = () => {
  const isNeonCardsEnabled = useFeatureFlag('isNeonCardsEnabled');
  const { neonRow, neonTitle } = getNeonClasses(isNeonCardsEnabled);
  const canBuyTicket = useFeatureFlag('isBuyTicketEnabled');

  return { neonRow, neonTitle, canBuyTicket };
};
