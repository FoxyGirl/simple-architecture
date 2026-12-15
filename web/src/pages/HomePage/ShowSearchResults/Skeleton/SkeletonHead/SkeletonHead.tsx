import { memo } from 'react';

import styles from './SkeletonHead.module.css';

export const SkeletonHead = memo(() => (
  <div className={styles.head} aria-hidden="true">
    <div className={styles.headLeft}>
      <div className={styles.titleBar} />
      <div className={styles.countPill} />
    </div>

    <div className={styles.echoBar} />
  </div>
));

SkeletonHead.displayName = 'SkeletonHead';
