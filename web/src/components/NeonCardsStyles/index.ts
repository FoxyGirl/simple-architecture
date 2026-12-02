import styles from './NeonCardsStyles.module.css';

/**
 * The neon-cards gateway: the whole feature lives in this folder. While the
 * flag is on the cards mix these class names in; while it is off all three
 * are the empty string and `clsx` drops them. The flag itself arrives from
 * the owning Presenter — this module stays a pure value-to-class mapping.
 */
export const getNeonClasses = (isEnabled: boolean) => ({
  neonCard: isEnabled ? styles.neonCard : '',
  neonRow: isEnabled ? styles.neonRow : '',
  neonTitle: isEnabled ? styles.neonTitle : '',
});
