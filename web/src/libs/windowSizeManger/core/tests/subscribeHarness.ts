import { vi } from 'vitest';

export type SubscribeModule = typeof import('../subscribe');

export const loadSubscribeModule = async (): Promise<SubscribeModule> => {
  vi.resetModules();
  vi.spyOn(console, 'log').mockImplementation(() => {});

  return import('../subscribe');
};

export const resizeCalls = (calls: ReadonlyArray<readonly unknown[]>) =>
  calls.filter(([type]) => type === 'resize');

export const flushFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
