import { memo } from 'react';

import { FunnelList } from './FunnelList';
import { useFunnelPanel } from './logic/useFunnelPanel';

import styles from './FunnelPanel.module.css';

const TITLE_ID = 'funnel-panel-title';

type FunnelPanelProps = Parameters<typeof useFunnelPanel>[0];

export const FunnelPanel = memo((props: FunnelPanelProps) => {
  const {
    isLoading,
    isError,
    errorMessage,
    isEmpty,
    hasFunnel,
    stageRows,
    outcomeRows,
    stoppedRows,
    errorReasonRows,
    signInDetours,
    signInDetoursLabel,
  } = useFunnelPanel(props);

  return (
    <section className={styles.panel} aria-labelledby={TITLE_ID}>
      <div className={styles.head}>
        <h2 id={TITLE_ID} className={styles.title}>
          Purchase funnel
        </h2>
        <p className={styles.meta}>
          Where visitors stop between Buy Ticket and a confirmed purchase.
        </p>
      </div>

      {isLoading && (
        <div className={styles.status} role="status">
          <p className={styles.statusText}>Loading funnel…</p>
        </div>
      )}
      {isError && (
        <div className={styles.error} role="alert">
          <p className={styles.errorTitle}>Couldn&apos;t load the funnel</p>
          <p className={styles.errorText}>{errorMessage}</p>
        </div>
      )}
      {isEmpty && (
        <p className={styles.empty}>
          No purchase attempts have been recorded yet.
        </p>
      )}

      {hasFunnel && (
        <div className={styles.body}>
          <div className={styles.stages}>
            {stageRows.map((row) => (
              <article key={row.stage} className={styles.stageRow}>
                <div className={styles.stageHead}>
                  <span className={styles.stageLabel}>{row.label}</span>
                  <span className={styles.stageCounts}>
                    {row.attemptsLabel} · {row.identitiesLabel}
                  </span>
                </div>
                <div className={styles.barTrack} aria-hidden="true">
                  <span
                    className={styles.barFill}
                    style={{ width: `${row.barWidth}%` }}
                  />
                </div>
                <div className={styles.stageMeta}>
                  <span>{row.conversionLabel}</span>
                  {row.dropOffLabel !== null && (
                    <span>Drop-off {row.dropOffLabel}</span>
                  )}
                </div>
              </article>
            ))}
          </div>

          <aside className={styles.side}>
            <FunnelList
              title="Outcomes"
              rows={outcomeRows}
              emptyMessage="No outcomes recorded."
            />
            <FunnelList
              title="Stopped at"
              rows={stoppedRows}
              emptyMessage="No unfinished attempts."
            />
            <FunnelList
              title="Purchase errors"
              rows={errorReasonRows}
              emptyMessage="No purchase errors."
            />

            <div className={styles.detour}>
              <span className={styles.detourCount}>{signInDetours}</span>
              <span className={styles.detourLabel}>{signInDetoursLabel}</span>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
});

FunnelPanel.displayName = 'FunnelPanel';
