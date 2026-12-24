/** One seat button prepared by the step presenter. */
export type SeatButtonModel = {
  id: string;
  row: string;
  number: number;
  label: string;
  isOccupied: boolean;
  isSelected: boolean;
};

/** One row of the hall's seat map, in catalog order. */
export type SeatRowModel = {
  id: string;
  label: string;
  seats: SeatButtonModel[];
};
