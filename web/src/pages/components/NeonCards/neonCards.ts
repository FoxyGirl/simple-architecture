import { isNeonCardsEnabled } from '~/constants';

import styles from './NeonCards.module.css';

/**
 * The neon-cards gateway: `isNeonCardsEnabled` is read only here. While the
 * flag is on the cards mix these class names in; while it is off all three
 * are the empty string and `clsx` drops them. This folder is the whole
 * feature — deleting it plus the imports and class arguments in `ShowCard` /
 * `ShowRowCard` removes neon without a trace.
 */
export const neonCard = isNeonCardsEnabled ? styles.neonCard : '';
export const neonRow = isNeonCardsEnabled ? styles.neonRow : '';
export const neonTitle = isNeonCardsEnabled ? styles.neonTitle : '';
