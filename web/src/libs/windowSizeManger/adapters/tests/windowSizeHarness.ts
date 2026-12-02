import { act } from '@testing-library/react';

export const setInnerWidth = (width: number) => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  });
};

/** Waits for the resize registry's coalescing frame to flush. */
export const flushFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

/** Sets `window.innerWidth`, emits `resize` and waits for the coalescing frame. */
export const setWidth = async (width: number) => {
  setInnerWidth(width);

  await act(async () => {
    window.dispatchEvent(new Event('resize'));
    await flushFrame();
  });
};
