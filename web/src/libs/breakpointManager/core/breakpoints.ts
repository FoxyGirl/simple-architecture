import type { Breakpoints, WidthLabel } from '../types';

import { DEFAULT_BREAKPOINTS } from './constants';

import { hasSubscribers } from './matchMediaStore';

let breakpoints: Breakpoints = { ...DEFAULT_BREAKPOINTS };

const assertAscending = (next: Breakpoints) => {
  const values = [next.sm, next.md, next.lg, next.xl];

  values.forEach((value, index) => {
    if (!Number.isFinite(value)) {
      throw new Error(
        'configureBreakpoints: breakpoints must be finite numbers.',
      );
    }

    const previous = values[index - 1];

    if (previous !== undefined && value <= previous) {
      throw new Error(
        'configureBreakpoints: breakpoints must be ascending (sm < md < lg < xl).',
      );
    }
  });
};

export const configureBreakpoints = (overrides: Partial<Breakpoints> = {}) => {
  if (hasSubscribers()) {
    console.warn(
      'configureBreakpoints: applied after components subscribed; mounted hooks keep the previous breakpoints until they remount.',
    );
  }

  const next = { ...breakpoints, ...overrides };

  assertAscending(next);
  breakpoints = next;
};

export const resetBreakpoints = () => {
  breakpoints = { ...DEFAULT_BREAKPOINTS };
};

export const getBreakpoints = (): Breakpoints => ({ ...breakpoints });

export const getLabelForWidth = (width: number): WidthLabel => {
  const { sm, md, lg, xl } = breakpoints;

  if (width <= sm - 1) {
    return 'xs';
  }

  if (width <= md - 1) {
    return 'sm';
  }

  if (width <= lg - 1) {
    return 'md';
  }

  if (width <= xl - 1) {
    return 'lg';
  }

  return 'xl';
};

export const getLabelQueries = (): Record<WidthLabel, string> => {
  const { sm, md, lg, xl } = breakpoints;

  return {
    xs: `(max-width: ${sm - 1}px)`,
    sm: `(min-width: ${sm}px) and (max-width: ${md - 1}px)`,
    md: `(min-width: ${md}px) and (max-width: ${lg - 1}px)`,
    lg: `(min-width: ${lg}px) and (max-width: ${xl - 1}px)`,
    xl: `(min-width: ${xl}px)`,
  };
};

export const getDesktopQuery = () => `(min-width: ${breakpoints.xl}px)`;

export const getLaptopQuery = () => `(min-width: ${breakpoints.lg}px)`;

export const getMobileQuery = () => `(max-width: ${breakpoints.lg - 1}px)`;
