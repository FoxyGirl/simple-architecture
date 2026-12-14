import { describe, expect, it } from 'vitest';

import { STATUS } from '~/constants';

import { getIsEmptyResponse } from '../getIsEmptyResponse';

describe('getIsEmptyResponse', () => {
  it('reports an empty response for a successful query without shows', () => {
    expect(getIsEmptyResponse({ status: STATUS.SUCCESS, totalCount: 0 })).toBe(
      true,
    );
  });

  it('is not empty while a successful query has shows', () => {
    expect(getIsEmptyResponse({ status: STATUS.SUCCESS, totalCount: 5 })).toBe(
      false,
    );
  });

  it('is not empty for idle, loading or failed queries', () => {
    expect(getIsEmptyResponse({ status: STATUS.IDLE, totalCount: 0 })).toBe(
      false,
    );
    expect(getIsEmptyResponse({ status: STATUS.LOADING, totalCount: 0 })).toBe(
      false,
    );
    expect(getIsEmptyResponse({ status: STATUS.ERROR, totalCount: 0 })).toBe(
      false,
    );
  });
});
