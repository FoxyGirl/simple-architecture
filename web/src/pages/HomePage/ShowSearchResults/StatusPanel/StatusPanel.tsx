import { memo } from 'react';
import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';

import styles from './StatusPanel.module.css';

const VARIANT_CLASSES = {
  empty: styles.iconDiscEmpty,
  error: styles.iconDiscError,
};

type StatusPanelVariant = keyof typeof VARIANT_CLASSES;

type StatusPanelProps = {
  overline: string;
  icon: LucideIcon;
  variant?: StatusPanelVariant;
  title: string;
  body: string;
  actionIcon: LucideIcon;
  actionLabel: string;
  onAction: () => void;
  actionAccent?: boolean;
};

export const StatusPanel = memo(
  ({
    overline,
    icon: Icon,
    variant = 'empty',
    title,
    body,
    actionIcon: ActionIcon,
    actionLabel,
    onAction,
    actionAccent = false,
  }: StatusPanelProps) => (
    <div className={styles.panel}>
      <div className={styles.overline}>
        <span className={styles.overlineDot} />
        {overline}
      </div>

      <div className={clsx(styles.iconDisc, VARIANT_CLASSES[variant])}>
        <Icon size={34} aria-hidden="true" />
      </div>

      <h2 className={styles.title}>{title}</h2>
      <p className={styles.body}>{body}</p>

      <button
        className={clsx(styles.action, { [styles.actionAccent]: actionAccent })}
        type="button"
        onClick={onAction}
      >
        <ActionIcon size={15} aria-hidden="true" />
        {actionLabel}
      </button>
    </div>
  ),
);

StatusPanel.displayName = 'StatusPanel';
