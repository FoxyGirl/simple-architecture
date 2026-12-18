import type { ReactNode } from 'react';

import { AccountBar } from './AccountBar';

import styles from './Layout.module.css';

export const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.app}>
      <AccountBar />
      <main className={styles.content}>{children}</main>
    </div>
  );
};
