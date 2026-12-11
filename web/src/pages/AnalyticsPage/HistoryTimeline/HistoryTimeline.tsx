import clsx from 'clsx';

import {
  ALL_EVENTS_LABEL,
  KIND_BADGE_CLASSES,
  KIND_DOT_CLASSES,
  KIND_ICONS,
  KIND_LABELS,
} from './constants';
import { useHistoryTimeline } from './logic/useHistoryTimeline';

import styles from './HistoryTimeline.module.css';

type HistoryTimelineProps = Parameters<typeof useHistoryTimeline>[0];

export const HistoryTimeline = (props: HistoryTimelineProps) => {
  const {
    isHistoryLoading,
    isHistoryError,
    historyErrorMessage,
    hasSelection,
    headingLabel,
    headingMeta,
    isEmpty,
    isAllEventsActive,
    kindChips,
    onToggleKind,
    onSelectAllKinds,
    dayGroups,
  } = useHistoryTimeline(props);
  return (
    <section className={styles.panel}>
      <div className={styles.head}>
        <div className={styles.headIdentity}>
          <h2 className={styles.title}>{headingLabel ?? 'History'}</h2>
          {headingMeta !== null && <p className={styles.meta}>{headingMeta}</p>}
        </div>
        <div className={styles.legend} role="group" aria-label="Event kinds">
          <button
            type="button"
            className={clsx(styles.chip, {
              [styles.chipActive]: isAllEventsActive,
            })}
            aria-pressed={isAllEventsActive}
            onClick={onSelectAllKinds}
          >
            {ALL_EVENTS_LABEL}
          </button>
          {kindChips.map(({ kind, isActive }) => (
            <button
              key={kind}
              type="button"
              className={clsx(styles.chip, { [styles.chipActive]: isActive })}
              aria-pressed={isActive}
              onClick={() => onToggleKind(kind)}
            >
              <span
                className={clsx(styles.dot, KIND_DOT_CLASSES[kind])}
                aria-hidden="true"
              />
              <span>{KIND_LABELS[kind]}</span>
            </button>
          ))}
        </div>
      </div>

      {isHistoryLoading && (
        <div className={styles.status} role="status">
          <p className={styles.statusText}>Loading history…</p>
        </div>
      )}
      {!isHistoryLoading && isHistoryError && (
        <div className={styles.error} role="alert">
          <p className={styles.errorTitle}>Couldn&apos;t load history</p>
          <p className={styles.errorText}>{historyErrorMessage}</p>
        </div>
      )}
      {!isHistoryLoading && !isHistoryError && !hasSelection && (
        <p className={styles.empty}>Select an identity to see its history.</p>
      )}
      {!isHistoryLoading && !isHistoryError && hasSelection && isEmpty && (
        <p className={styles.empty}>
          No events recorded for this identity yet.
        </p>
      )}
      {!isHistoryLoading && !isHistoryError && !isEmpty && (
        <div className={styles.scroll}>
          {dayGroups.map((group) => (
            <section key={group.label} className={styles.dayGroup}>
              <h3 className={styles.dayLabel}>{group.label}</h3>
              <ul className={styles.entries}>
                {group.entries.map((entry) => {
                  const Icon = KIND_ICONS[entry.kind];

                  return (
                    <li key={entry.id} className={styles.entry}>
                      <span className={styles.time}>{entry.timeLabel}</span>
                      <span
                        className={clsx(
                          styles.badge,
                          KIND_BADGE_CLASSES[entry.kind],
                        )}
                        aria-hidden="true"
                      >
                        <Icon size={13} />
                      </span>
                      <span className={styles.description}>
                        {entry.description}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
};
