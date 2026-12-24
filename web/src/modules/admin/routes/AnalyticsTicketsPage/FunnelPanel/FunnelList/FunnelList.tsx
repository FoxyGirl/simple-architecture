import { memo } from 'react';

import type { FunnelStatRow } from '../../types';

import styles from './FunnelList.module.css';

type FunnelListProps = {
  title: string;
  rows: FunnelStatRow[];
  emptyMessage: string;
};

/** A titled side-list of the funnel panel: counts or formatted count labels. */
export const FunnelList = memo(
  ({ title, rows, emptyMessage }: FunnelListProps) => (
    <section className={styles.card}>
      <h3 className={styles.cardTitle}>{title}</h3>
      {rows.length === 0 ? (
        <p className={styles.note}>{emptyMessage}</p>
      ) : (
        <ul className={styles.list}>
          {rows.map((row) => (
            <li key={row.key} className={styles.listRow}>
              <span>{row.label}</span>
              <span className={styles.listCount}>{row.value}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  ),
);

FunnelList.displayName = 'FunnelList';
