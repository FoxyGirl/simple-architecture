import { getLabelForWidth } from '../core/breakpoints';
import { getCurrentWidth } from '../core/getCurrentWidth';

export const getCurrentWidthLabel = () => {
  return getLabelForWidth(getCurrentWidth());
};
