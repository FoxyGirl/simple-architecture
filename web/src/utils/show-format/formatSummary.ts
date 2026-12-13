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
