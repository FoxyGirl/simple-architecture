import { describe, expect, it } from 'vitest';

import type { AnalyticsUserSummary } from '~/types/analytics';
import { formatTime } from '~/utils/time/formatTime';

import { ANALYTICS_USER_KIND } from '~/constants';

import { buildIdentityRows } from '../buildIdentityRows';

const summary = (
  id: string,
  kind: (typeof ANALYTICS_USER_KIND)[keyof typeof ANALYTICS_USER_KIND],
): AnalyticsUserSummary => ({
  id,
  kind,
  label: id,
  eventCount: 3,
  lastEventAt: 1_700_000_000_000,
});

describe('buildIdentityRows', () => {
  it('partitions the summaries into users and anonymous rows', () => {
    const rows = buildIdentityRows({
      users: [
        summary('a@b.c', ANALYTICS_USER_KIND.USER),
        summary('v-1', ANALYTICS_USER_KIND.ANONYMOUS),
      ],
      selectedUserId: null,
    });

    expect(rows.userRows.map((row) => row.id)).toEqual(['a@b.c']);
    expect(rows.anonymousRows.map((row) => row.id)).toEqual(['v-1']);
  });

  it('prepares the count and last-activity meta label', () => {
    const rows = buildIdentityRows({
      users: [summary('a@b.c', ANALYTICS_USER_KIND.USER)],
      selectedUserId: null,
    });

    expect(rows.userRows[0]?.metaLabel).toBe(
      `3 events · last ${formatTime(1_700_000_000_000)}`,
    );
  });

  it('marks the applied selection', () => {
    const rows = buildIdentityRows({
      users: [
        summary('a@b.c', ANALYTICS_USER_KIND.USER),
        summary('v-1', ANALYTICS_USER_KIND.ANONYMOUS),
      ],
      selectedUserId: 'v-1',
    });

    expect(rows.userRows[0]?.isSelected).toBe(false);
    expect(rows.anonymousRows[0]?.isSelected).toBe(true);
  });

  it('builds empty groups without summaries', () => {
    expect(buildIdentityRows({ users: [], selectedUserId: null })).toEqual({
      userRows: [],
      anonymousRows: [],
    });
  });
});
