import { describe, expect, it } from 'vitest';

import { FUNNEL_STAGE } from '~/constants';

import { buildFunnelRows } from '../buildFunnelRows';
import { buildStoppedRows } from '../buildStoppedRows';

describe('buildStoppedRows', () => {
  it('joins each stop entry with its prepared stage label', () => {
    const stageRows = buildFunnelRows({
      stages: [{ stage: FUNNEL_STAGE.SEAT_SELECT, attempts: 4, identities: 2 }],
    });

    expect(
      buildStoppedRows({
        stoppedAt: [{ stage: FUNNEL_STAGE.SEAT_SELECT, attempts: 4 }],
        stageRows,
      }),
    ).toEqual([
      { key: 'seat_select', label: 'Seat selected', value: '4 attempts' },
    ]);
  });

  it('falls back to the raw stage without a prepared row label', () => {
    expect(
      buildStoppedRows({
        stoppedAt: [{ stage: FUNNEL_STAGE.HALL_SELECT, attempts: 1 }],
        stageRows: [],
      }),
    ).toEqual([
      { key: 'hall_select', label: 'hall_select', value: '1 attempt' },
    ]);
  });

  it('builds an empty list without stop entries', () => {
    expect(buildStoppedRows({ stoppedAt: [], stageRows: [] })).toEqual([]);
  });
});
