import type { Show } from '~/types/show';

export const formatNetwork = (show: Show): string =>
  show.network?.name ?? show.webChannel?.name ?? '—';
