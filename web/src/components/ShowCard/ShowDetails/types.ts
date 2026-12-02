import type { Show } from '~/types';

/**
 * The show-details feature props: the show whose summary and web channel the
 * dialogs render. The feature owns its transient dialog state.
 */
export type ShowDetailsProps = {
  show: Show;
};

/**
 * The web-channel block the nested dialog renders, already narrowed by the
 * feature's presenter: the id stays out, and the country and official site are
 * resolved to the values the dialog shows.
 */
export type WebChannelDetails = {
  name: string;
  country: string;
  site: string;
  hasSite: boolean;
};
