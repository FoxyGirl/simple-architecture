import type { SeatCell, SeatRef } from '~/types/tickets';

import type { SeatButtonModel, SeatRowModel } from '../../types';

const isSelectedSeat = (seat: SeatCell, selected: SeatRef | null): boolean =>
  selected !== null &&
  selected.row === seat.row &&
  selected.number === seat.number;

/**
 * Groups the flat backend seat map into the row list the View maps: the
 * catalog order is preserved, every seat carries its prepared availability
 * and selection flags, and the accessible label names the seat address.
 */
export const buildSeatRows = (
  seats: SeatCell[],
  selected: SeatRef | null,
): SeatRowModel[] => {
  const rows: SeatRowModel[] = [];

  for (const seat of seats) {
    const model: SeatButtonModel = {
      id: `${seat.row}${seat.number}`,
      row: seat.row,
      number: seat.number,
      label: `Seat ${seat.row}${seat.number}`,
      isOccupied: seat.occupied,
      isSelected: isSelectedSeat(seat, selected),
    };
    const currentRow = rows[rows.length - 1];

    if (currentRow !== undefined && currentRow.label === seat.row) {
      currentRow.seats.push(model);
    } else {
      rows.push({ id: seat.row, label: seat.row, seats: [model] });
    }
  }

  return rows;
};
