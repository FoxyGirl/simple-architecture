import type { Breakpoints } from '../types';

export const LABELS = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export const DEFAULT_BREAKPOINTS: Breakpoints = {
  sm: 321,
  md: 640,
  lg: 768,
  xl: 1024,
};
