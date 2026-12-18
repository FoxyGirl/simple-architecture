import { ANALYTICS_EVENT } from '~/libs/analytics';

import { EVENT_KIND, type AnalyticsEventKind } from '../../constants';

const {
  APP_BOOT,
  PAGE_VIEW,
  GENRE_FILTER_CHANGE,
  PAGE_CHANGE,
  SHOW_DETAILS_OPEN,
  SHOW_EXTERNAL_LINK_CLICK,
  ANALYTICS_USER_SELECT,
  SEARCH_INPUT,
  SEARCH_SUBMIT,
  FAVORITE_ADD,
  FAVORITE_REMOVE,
  SIGN_IN,
  SIGN_IN_ERROR,
  SIGN_OUT,
  FLAG_CREATE,
  FLAG_TOGGLE,
  FLAG_DELETE,
  TICKET_FLOW_START,
  TICKET_HALL_SELECT,
  TICKET_SHOWTIME_SELECT,
  TICKET_SEAT_SELECT,
  TICKET_PURCHASE_ERROR,
  TICKET_SUMMARY_OPEN,
  TICKET_PURCHASED,
} = ANALYTICS_EVENT;

const BROWSING: readonly string[] = [
  APP_BOOT,
  PAGE_VIEW,
  GENRE_FILTER_CHANGE,
  PAGE_CHANGE,
  SHOW_DETAILS_OPEN,
  SHOW_EXTERNAL_LINK_CLICK,
  ANALYTICS_USER_SELECT,
];

const SEARCH: readonly string[] = [SEARCH_INPUT, SEARCH_SUBMIT];
const FAVORITES: readonly string[] = [FAVORITE_ADD, FAVORITE_REMOVE];
const ACCOUNT: readonly string[] = [SIGN_IN, SIGN_IN_ERROR, SIGN_OUT];
const FLAGS: readonly string[] = [FLAG_CREATE, FLAG_TOGGLE, FLAG_DELETE];
const TICKETS: readonly string[] = [
  TICKET_FLOW_START,
  TICKET_HALL_SELECT,
  TICKET_SHOWTIME_SELECT,
  TICKET_SEAT_SELECT,
  TICKET_PURCHASE_ERROR,
  TICKET_SUMMARY_OPEN,
  TICKET_PURCHASED,
];

/**
 * The Timeline accent kind of one catalog event: the six groups the legend
 * shows, plus `unknown` for foreign names so their neutral accent never
 * pretends to be a known group.
 */
export const eventKind = (name: string): AnalyticsEventKind => {
  if (BROWSING.includes(name)) return EVENT_KIND.BROWSING;
  if (SEARCH.includes(name)) return EVENT_KIND.SEARCH;
  if (FAVORITES.includes(name)) return EVENT_KIND.FAVORITES;
  if (ACCOUNT.includes(name)) return EVENT_KIND.ACCOUNT;
  if (FLAGS.includes(name)) return EVENT_KIND.FLAGS;
  if (TICKETS.includes(name)) return EVENT_KIND.TICKETS;

  return EVENT_KIND.UNKNOWN;
};
