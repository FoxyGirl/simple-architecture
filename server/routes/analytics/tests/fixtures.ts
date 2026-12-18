import { vi } from 'vitest';

import { resetAnalyticsEvents } from '../storage';

export const ADA = 'ada@example.com';
export const VISITOR = '9b2f7c31-5a4e-4d0b-9c2f-1e8a7b6c5d4e';
export const T0 = Date.parse('2026-12-11T10:00:00.000Z');

/** The exported storage seam: no events, and the ingest clock pinned to T0. */
export const resetStoreWithFrozenClock = (): void => {
  resetAnalyticsEvents();
  vi.useFakeTimers();
  vi.setSystemTime(T0);
};
