import type { ShowNetwork } from '~/types/show';

/**
 * The show-details feature props: only the values the feature renders or
 * tracks — the show identity for the analytics events, the title plus the
 * raw summary and web-channel data its presenter narrows for the dialogs.
 * The feature owns its transient dialog state.
 */
export type ShowDetailsProps = {
  showId: number;
  showName: string;
  summary: string | null;
  webChannel: ShowNetwork | null;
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
