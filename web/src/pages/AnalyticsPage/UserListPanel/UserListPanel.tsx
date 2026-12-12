import clsx from 'clsx';

import { useUserListPanel } from './logic/useUserListPanel';

import styles from './UserListPanel.module.css';

type UserListPanelProps = Parameters<typeof useUserListPanel>[0];

export const UserListPanel = (props: UserListPanelProps) => {
  const {
    isUsersLoading,
    isUsersError,
    usersErrorMessage,
    onSelectUser,
    isAnonymousOpen,
    onToggleAnonymous,
    isEmpty,
    totalCount,
    userRows,
    anonymousRows,
  } = useUserListPanel(props);

  return (
    <aside className={styles.panel}>
      <div className={styles.head}>
        <h2 className={styles.title}>Identities</h2>
        <span className={styles.count}>{totalCount}</span>
      </div>

      {isUsersLoading && (
        <div className={styles.status} role="status">
          <p className={styles.statusText}>Loading identities…</p>
        </div>
      )}
      {!isUsersLoading && isUsersError && (
        <div className={styles.error} role="alert">
          <p className={styles.errorTitle}>Couldn&apos;t load identities</p>
          <p className={styles.errorText}>{usersErrorMessage}</p>
        </div>
      )}
      {!isUsersLoading && !isUsersError && isEmpty && (
        <p className={styles.empty}>No identities have recorded events yet.</p>
      )}
      {!isUsersLoading && !isUsersError && !isEmpty && (
        <div className={styles.list}>
          {userRows.length > 0 && (
            <p className={styles.sectionLabel}>Signed-in users</p>
          )}
          {userRows.map((row) => (
            <button
              key={row.id}
              type="button"
              className={clsx(styles.row, {
                [styles.rowSelected]: row.isSelected,
              })}
              aria-pressed={row.isSelected}
              onClick={() => onSelectUser(row.id)}
            >
              <span className={styles.rowLabel}>{row.label}</span>
              <span className={styles.rowMeta}>{row.metaLabel}</span>
            </button>
          ))}
          {anonymousRows.length > 0 && (
            <div className={styles.group}>
              <button
                type="button"
                className={styles.groupHead}
                aria-expanded={isAnonymousOpen}
                onClick={onToggleAnonymous}
              >
                <span className={styles.groupLabel}>Anonymous</span>
                <span className={styles.count}>{anonymousRows.length}</span>
              </button>
              {isAnonymousOpen &&
                anonymousRows.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    className={clsx(styles.row, styles.rowVisitor, {
                      [styles.rowSelected]: row.isSelected,
                    })}
                    aria-pressed={row.isSelected}
                    onClick={() => onSelectUser(row.id)}
                  >
                    <span className={styles.rowLabelMono}>{row.label}</span>
                    <span className={styles.rowMeta}>{row.metaLabel}</span>
                  </button>
                ))}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
