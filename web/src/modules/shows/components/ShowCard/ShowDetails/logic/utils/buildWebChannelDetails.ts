import type { ShowNetwork } from '~/types/show';
import { formatCountry } from '~/utils/show-format/formatCountry';
import type { WebChannelDetails } from '../../types';

const NO_DATA = '—';

type BuildWebChannelDetailsParams = {
  webChannel: ShowNetwork | null;
};

/**
 * Narrows the raw web channel into the block the nested dialog renders:
 * the name falls back to the no-data dash, the country goes through the
 * shared formatter and the official site resolves to its link plus flag —
 * the channel id never leaves the presenter.
 */
export const buildWebChannelDetails = ({
  webChannel,
}: BuildWebChannelDetailsParams): WebChannelDetails => ({
  name: webChannel?.name ?? NO_DATA,
  country: formatCountry(webChannel?.country),
  site: webChannel?.officialSite ?? '',
  hasSite: Boolean(webChannel?.officialSite),
});
