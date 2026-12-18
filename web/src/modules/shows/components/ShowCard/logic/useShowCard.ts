import { useFeatureFlag } from '~/libs/featureFlags';

import { FEATURE_FLAG } from '~/constants';

import { getNeonClasses } from '~/modules/shows/components/NeonCardsStyles';

/**
 * The ShowCard presenter: the neon and Buy Ticket flags are live stream
 * values, so the card reads them here and receives prepared class names and
 * the prepared toggle. The View never touches a flag or the gateway itself.
 */
export const useShowCard = () => {
  const isNeonCardsEnabled = useFeatureFlag(FEATURE_FLAG.NEON_CARDS);
  const { neonCard, neonTitle } = getNeonClasses(isNeonCardsEnabled);
  const canBuyTicket = useFeatureFlag(FEATURE_FLAG.BUY_TICKET);

  return { neonCard, neonTitle, canBuyTicket };
};
