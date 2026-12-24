import type { Cinema } from '~/types/tickets';
import type { HallCardModel } from '../../types';

import { getHallMeta } from './getHallMeta';

type BuildHallCardsParams = {
  cinemas: Cinema[];
  selectedHallId: string | null;
};

/**
 * Prepares the catalog halls into the card models the step's list renders:
 * the backend hall narrowed to its display values, the derived seat-count
 * meta and the draft's stored selection marked.
 */
export const buildHallCards = ({
  cinemas,
  selectedHallId,
}: BuildHallCardsParams): HallCardModel[] =>
  cinemas.map((hall) => ({
    id: hall.id,
    name: hall.name,
    meta: getHallMeta(hall.rows, hall.seatsPerRow),
    features: hall.features,
    isSelected: hall.id === selectedHallId,
  }));
