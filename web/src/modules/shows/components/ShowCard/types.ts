import type { Show } from '~/types/show';

/**
 * Presentational show-card props: the show it renders plus the favorite
 * state and handler its host owns. The details feature is self-contained in
 * `ShowDetails`, which keeps its transient dialog state.
 */
export type ShowCardProps = {
  show: Show;
  isFavorite: boolean;
  onToggleFavorite: (show: Show) => void;
  onBuyTicket?: (show: Show) => void;
  isRemoved?: boolean;
  isPending?: boolean;
  canFavorite?: boolean;
};
