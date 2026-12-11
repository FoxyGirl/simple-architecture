import type { ShowNetwork } from '~/types/show';

/** The country of a network or web channel; TVmaze may omit it entirely. */
export const formatCountry = (
  country: ShowNetwork['country'] | undefined,
): string => (country ? `${country.name} · ${country.code}` : '—');
