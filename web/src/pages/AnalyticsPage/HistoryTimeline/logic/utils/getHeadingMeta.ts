import { ANALYTICS_USER_KIND } from '~/constants';
import { pluralize } from '~/utils/pluralize';

import type { AnalyticsUserKind } from '~/constants';
import type { HeadingMetaParams } from './types';

const IDENTITY_KIND_LABELS: Record<AnalyticsUserKind, string> = {
  [ANALYTICS_USER_KIND.USER]: 'signed-in user',
  [ANALYTICS_USER_KIND.ANONYMOUS]: 'anonymous visitor',
};

/**
 * The selected identity's heading meta ("6 events · signed-in user"), or
 * `null` while no identity is applied — the View keeps the bare "History"
 * title then.
 */
export const getHeadingMeta = ({
  kind,
  visibleEventsCount,
}: HeadingMetaParams): string | null =>
  kind === null
    ? null
    : `${visibleEventsCount} ${pluralize(visibleEventsCount, 'event')} · ${IDENTITY_KIND_LABELS[kind]}`;
