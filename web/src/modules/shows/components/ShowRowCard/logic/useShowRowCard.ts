import { useFeatureFlag } from '~/libs/featureFlags';

import { getNeonClasses } from '~/modules/shows/components/NeonCardsStyles';

/**
 * The ShowRowCard presenter: the neon flag is a live stream value, so the row
 * reads it here and receives the prepared class names. The View never touches
 * the flag or the gateway itself.
 */
export const useShowRowCard = () => {
  const isNeonCardsEnabled = useFeatureFlag('isNeonCardsEnabled');
  const { neonRow, neonTitle } = getNeonClasses(isNeonCardsEnabled);

  return { neonRow, neonTitle };
};
