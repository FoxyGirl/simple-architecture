import { describe, expect, it } from 'vitest';

import { STATUS } from '~/constants';

import { getHasDataFrame } from '../getHasDataFrame';

describe('getHasDataFrame', () => {
  it('reports a data frame for a successful query with shows', () => {
    expect(getHasDataFrame({ status: STATUS.SUCCESS, totalCount: 5 })).toBe(
      true,
    );
  });

  it('has no frame for an empty successful query', () => {
    expect(getHasDataFrame({ status: STATUS.SUCCESS, totalCount: 0 })).toBe(
      false,
    );
  });

  it('has no frame for idle, loading or failed queries', () => {
    expect(getHasDataFrame({ status: STATUS.IDLE, totalCount: 5 })).toBe(false);
    expect(getHasDataFrame({ status: STATUS.LOADING, totalCount: 5 })).toBe(
      false,
    );
    expect(getHasDataFrame({ status: STATUS.ERROR, totalCount: 5 })).toBe(
      false,
    );
  });
});
