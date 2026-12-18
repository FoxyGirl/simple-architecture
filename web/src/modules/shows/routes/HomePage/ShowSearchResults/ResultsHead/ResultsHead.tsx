import { memo } from 'react';

import { useIsDesktop } from '~/libs/breakpointManager';

import { useResultsHead } from './logic/useResultsHead';

import styles from './ResultsHead.module.css';

export const ResultsHead = memo(() => {
  const { countLabel, compactCountLabel, resultsEcho } = useResultsHead();

  const isDesktop = useIsDesktop();

  return (
    <div className={styles.head}>
      <div className={styles.headLeft}>
        <h2 className={styles.title}>Search Results</h2>
        <span className={styles.countPill}>
          {isDesktop ? countLabel : compactCountLabel}
        </span>
      </div>

      <p className={styles.queryEcho}>
        {resultsEcho.query}
        {resultsEcho.filter ? ` · ${resultsEcho.filter}` : ''}
      </p>
    </div>
  );
});

ResultsHead.displayName = 'ResultsHead';
