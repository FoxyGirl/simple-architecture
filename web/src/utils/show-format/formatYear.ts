import type { Show } from '~/types/show';

export const formatYear = (show: Show): string => {
  const date = show.premiered ?? show.ended;
  return date ? date.slice(0, 4) : '—';
};
