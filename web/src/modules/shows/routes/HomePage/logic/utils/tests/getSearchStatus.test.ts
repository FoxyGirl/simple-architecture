import { describe, expect, it } from 'vitest';

import type { SearchStatusParams } from '../types';

import { STATUS } from '~/constants';

import { getSearchStatus } from '../getSearchStatus';

const settled: SearchStatusParams = {
  pendingDraft: null,
  search: 'batman',
  isLoading: false,
  isRestoring: false,
  errorMessage: null,
};

describe('getSearchStatus', () => {
  it('is idle for an empty draft and for no draft without a search', () => {
    expect(getSearchStatus({ ...settled, pendingDraft: '' })).toBe(STATUS.IDLE);
    expect(getSearchStatus({ ...settled, search: '' })).toBe(STATUS.IDLE);
  });

  it('is loading while a draft is pending', () => {
    expect(getSearchStatus({ ...settled, pendingDraft: 'robin' })).toBe(
      STATUS.LOADING,
    );
  });

  it('is loading while either run is in flight', () => {
    expect(getSearchStatus({ ...settled, isLoading: true })).toBe(
      STATUS.LOADING,
    );
    expect(getSearchStatus({ ...settled, isRestoring: true })).toBe(
      STATUS.LOADING,
    );
  });

  it('surfaces a stored error once every run settled', () => {
    expect(getSearchStatus({ ...settled, errorMessage: 'offline' })).toBe(
      STATUS.ERROR,
    );
  });

  it('reports success for a settled search without an error', () => {
    expect(getSearchStatus(settled)).toBe(STATUS.SUCCESS);
  });
});
