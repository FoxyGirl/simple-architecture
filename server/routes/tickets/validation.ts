import type { SeatRef } from './types';

import type { Show } from '@server/types';

// Recorded decision: the accepted show snapshot is validated by identity —
// a finite numeric `id` and a non-empty `name` — exactly like the favorites
// route, and stored as-is.
export const isShowSnapshot = (value: unknown): value is Show => {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as { id?: unknown; name?: unknown };

  return (
    typeof candidate.id === 'number' &&
    Number.isFinite(candidate.id) &&
    typeof candidate.name === 'string' &&
    candidate.name !== ''
  );
};

// The seat address is validated against the hall geometry: a single
// uppercase row letter inside the hall's rows and an integer seat number
// inside 1..seatsPerRow. Occupancy is deliberately NOT checked — the PRD
// asks for no real availability enforcement.
const isSeatInHall = (
  value: unknown,
  rows: number,
  seatsPerRow: number,
): value is SeatRef => {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as { row?: unknown; number?: unknown };

  if (typeof candidate.row !== 'string' || !/^[A-Z]$/.test(candidate.row)) {
    return false;
  }

  if (
    typeof candidate.number !== 'number' ||
    !Number.isInteger(candidate.number)
  ) {
    return false;
  }

  const rowIndex = candidate.row.charCodeAt(0) - 65;

  return (
    rowIndex < rows && candidate.number >= 1 && candidate.number <= seatsPerRow
  );
};

// A purchase carries one or more seat addresses: a non-empty array whose
// every element validates against the hall geometry and whose addresses are
// unique. Occupancy is deliberately NOT checked, as for a single seat.
export const isSeatListInHall = (
  value: unknown,
  rows: number,
  seatsPerRow: number,
): value is SeatRef[] => {
  if (!Array.isArray(value) || value.length === 0) return false;

  const addresses = new Set<string>();

  for (const seat of value) {
    if (!isSeatInHall(seat, rows, seatsPerRow)) return false;

    const address = `${seat.row}${seat.number}`;

    if (addresses.has(address)) return false;

    addresses.add(address);
  }

  return true;
};
