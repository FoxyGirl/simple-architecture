import type { Show, ShowNetwork } from '~/types';

export const formatRating = (average?: number | null): string =>
  average === null || average === undefined ? 'NR' : average.toFixed(1);

export const formatYear = (show: Show): string => {
  const date = show.premiered ?? show.ended;
  return date ? date.slice(0, 4) : '—';
};

export const formatNetwork = (show: Show): string =>
  show.network?.name ?? show.webChannel?.name ?? '—';

/** The country of a network or web channel; TVmaze may omit it entirely. */
export const formatCountry = (
  country: ShowNetwork['country'] | undefined,
): string => (country ? `${country.name} · ${country.code}` : '—');

/**
 * TVmaze summaries are HTML fragments; the details dialog renders them as
 * plain text paragraphs, so no remote markup ever reaches the DOM.
 */
export const formatSummary = (summary: string | null): string => {
  if (!summary) {
    return '';
  }

  const doc = new DOMParser().parseFromString(summary, 'text/html');
  const paragraphs = Array.from(doc.body.querySelectorAll('p'))
    .map((paragraph) => paragraph.textContent?.trim() ?? '')
    .filter((text) => text.length > 0);

  const blocks = paragraphs.length > 0 ? paragraphs : [doc.body.textContent];

  return blocks
    .map((block) => block?.trim() ?? '')
    .filter((text) => text.length > 0)
    .join('\n\n');
};
