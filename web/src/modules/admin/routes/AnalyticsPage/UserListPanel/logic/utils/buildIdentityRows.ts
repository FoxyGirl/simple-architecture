import type { AnalyticsUserSummary } from '~/types/analytics';
import { pluralize } from '~/utils/pluralize';
import { formatTime } from '~/utils/time/formatTime';
import type { AnalyticsIdentityRow } from '../../../types';

import { ANALYTICS_USER_KIND } from '~/constants';

type BuildIdentityRowsParams = {
  users: AnalyticsUserSummary[];
  selectedUserId: string | null;
};

/** The prepared identity rows, partitioned into the two list groups. */
export type IdentityRows = {
  userRows: AnalyticsIdentityRow[];
  anonymousRows: AnalyticsIdentityRow[];
};

const toRow = (
  summary: AnalyticsUserSummary,
  selectedUserId: string | null,
): AnalyticsIdentityRow => ({
  id: summary.id,
  label: summary.label,
  metaLabel: `${summary.eventCount} ${pluralize(summary.eventCount, 'event')} · last ${formatTime(summary.lastEventAt)}`,
  isSelected: summary.id === selectedUserId,
});

/**
 * Maps the Entity's identity summaries into the rows the viewer list
 * renders — signed-in users first, then the anonymous visitors — with the
 * count and last-activity meta prepared and the applied selection marked.
 */
export const buildIdentityRows = ({
  users,
  selectedUserId,
}: BuildIdentityRowsParams): IdentityRows => ({
  userRows: users
    .filter((summary) => summary.kind === ANALYTICS_USER_KIND.USER)
    .map((summary) => toRow(summary, selectedUserId)),
  anonymousRows: users
    .filter((summary) => summary.kind === ANALYTICS_USER_KIND.ANONYMOUS)
    .map((summary) => toRow(summary, selectedUserId)),
});
