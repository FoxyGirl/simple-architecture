import { pluralize } from '~/utils/pluralize';

/**
 * The selected-seats label shared by the flow shell subhead and the seat
 * step footer: "1 seat selected" / "3 seats selected".
 */
export const formatSeatCountLabel = (count: number): string =>
  `${count} ${pluralize(count, 'seat')} selected`;
