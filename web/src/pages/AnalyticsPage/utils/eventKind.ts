import { ANALYTICS_EVENT } from '~/analytics';

import { EVENT_KIND } from '../constants';
import type { AnalyticsEventKind } from '../types';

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

/**
 * The Timeline accent kind of one catalog event: the five groups the canvas
 * legend shows, plus `unknown` for foreign names so their neutral accent
 * never pretends to be a known group.
 */
export const eventKind = (name: string): AnalyticsEventKind => {
  if (BROWSING.includes(name)) return EVENT_KIND.BROWSING;
  if (SEARCH.includes(name)) return EVENT_KIND.SEARCH;
  if (FAVORITES.includes(name)) return EVENT_KIND.FAVORITES;
  if (ACCOUNT.includes(name)) return EVENT_KIND.ACCOUNT;
  if (FLAGS.includes(name)) return EVENT_KIND.FLAGS;

  return EVENT_KIND.UNKNOWN;
};
