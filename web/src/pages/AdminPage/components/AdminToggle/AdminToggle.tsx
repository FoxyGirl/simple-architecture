import styles from './AdminToggle.module.css';

type AdminToggleProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/**
 * The stylized boolean switch used by the flag rows and the creation form:
 * a real checkbox input (kept focusable for keyboard and assistive
 * technology) behind a visual track.
 */
export const AdminToggle = ({ label, checked, onChange }: AdminToggleProps) => (
  <label className={styles.toggle}>
    <input
      type="checkbox"
      className={styles.toggleInput}
      checked={checked}
      onChange={(event) => onChange(event.currentTarget.checked)}
      aria-label={label}
    />
    <span className={styles.toggleTrack} aria-hidden="true" />
  </label>
);
