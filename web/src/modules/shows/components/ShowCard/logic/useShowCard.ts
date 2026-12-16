import { useFeatureFlag } from '~/libs/featureFlags';

import { getNeonClasses } from '~/modules/shows/components/NeonCardsStyles';

/**
 * The ShowCard presenter: the neon flag is a live stream value, so the card
 * reads it here and receives the prepared class names. The View never touches
 * the flag or the gateway itself.
 */
export const useShowCard = () => {
  const isNeonCardsEnabled = useFeatureFlag('isNeonCardsEnabled');
  const { neonCard, neonTitle } = getNeonClasses(isNeonCardsEnabled);

  return { neonCard, neonTitle };
};
