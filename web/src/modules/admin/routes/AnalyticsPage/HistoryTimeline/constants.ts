import {
  Circle,
  Eye,
  Flag,
  Heart,
  LogIn,
  Search,
  Ticket,
  type LucideIcon,
} from 'lucide-react';

import styles from './HistoryTimeline.module.css';

/** The unfiltered chip: no dot, first in the row, clears every selection. */
export const ALL_EVENTS_LABEL = 'All events';

/**
 * The accent kinds of the viewer Timeline: every catalog event maps onto one
 * of them (the legend), and foreign names fall back to `unknown`. The View
 * reads the kind only through the prepared class maps of the Timeline.
 */
export const EVENT_KIND = {
  BROWSING: 'browsing',
  SEARCH: 'search',
  FAVORITES: 'favorites',
  ACCOUNT: 'account',
  FLAGS: 'flags',
  TICKETS: 'tickets',
  UNKNOWN: 'unknown',
} as const;

/** The union of the accent kinds, derived from the constant. */
export type AnalyticsEventKind = (typeof EVENT_KIND)[keyof typeof EVENT_KIND];

/** The kinds the legend shows, in the canvas order; Tickets stays code-only
 * until the canvas legend catches up. */
export const LEGEND_KINDS: readonly AnalyticsEventKind[] = [
  EVENT_KIND.BROWSING,
  EVENT_KIND.SEARCH,
  EVENT_KIND.FAVORITES,
  EVENT_KIND.ACCOUNT,
  EVENT_KIND.FLAGS,
  EVENT_KIND.TICKETS,
];

export const KIND_LABELS: Record<AnalyticsEventKind, string> = {
  browsing: 'Browsing',
  search: 'Search',
  favorites: 'Favorites',
  account: 'Account',
  flags: 'Flags',
  tickets: 'Tickets',
  unknown: 'Other',
};

export const KIND_ICONS: Record<AnalyticsEventKind, LucideIcon> = {
  browsing: Eye,
  search: Search,
  favorites: Heart,
  account: LogIn,
  flags: Flag,
  tickets: Ticket,
  unknown: Circle,
};

export const KIND_DOT_CLASSES: Record<AnalyticsEventKind, string> = {
  browsing: styles.dotBrowsing,
  search: styles.dotSearch,
  favorites: styles.dotFavorites,
  account: styles.dotAccount,
  flags: styles.dotFlags,
  tickets: styles.dotTickets,
  unknown: styles.dotUnknown,
};

export const KIND_BADGE_CLASSES: Record<AnalyticsEventKind, string> = {
  browsing: styles.badgeBrowsing,
  search: styles.badgeSearch,
  favorites: styles.badgeFavorites,
  account: styles.badgeAccount,
  flags: styles.badgeFlags,
  tickets: styles.badgeTickets,
  unknown: styles.badgeUnknown,
};

/** The anti-flash guard window: states that settle sooner never render. */
export const FLASH_GUARD_DELAY_MS = 200;
