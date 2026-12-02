import type { LABELS } from './core/constants';

export type Breakpoints = {
  sm: number;
  md: number;
  lg: number;
  xl: number;
};

export type WidthLabel = (typeof LABELS)[number];
