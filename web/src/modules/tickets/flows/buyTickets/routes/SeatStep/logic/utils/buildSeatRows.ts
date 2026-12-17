import type { SeatCell, SeatRef } from '~/types/tickets';

import type { SeatButtonModel, SeatRowModel } from '../../types';

const getSeatAddress = (seat: SeatRef): string => `${seat.row}${seat.number}`;

/**
 * Groups the flat backend seat map into the row list the View maps: the
 * catalog order is preserved, every seat carries its prepared availability
 * and selection flags (every draft seat is marked), and the accessible label
 * names the seat address.
 */
export const buildSeatRows = (
  seats: SeatCell[],
  selected: SeatRef[],
): SeatRowModel[] => {
  const selectedAddresses = new Set(selected.map(getSeatAddress));
  const rows: SeatRowModel[] = [];

  for (const seat of seats) {
    const model: SeatButtonModel = {
      id: `${seat.row}${seat.number}`,
      row: seat.row,
      number: seat.number,
      label: `Seat ${seat.row}${seat.number}`,
      isOccupied: seat.occupied,
      isSelected: selectedAddresses.has(getSeatAddress(seat)),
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
