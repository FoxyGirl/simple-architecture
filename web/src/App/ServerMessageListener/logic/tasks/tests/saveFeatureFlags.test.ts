import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ServerMessage } from '~/libs/api';
import { applyFeatureFlags } from '~/libs/featureFlags';

import { SERVER_MESSAGE_TYPE } from '~/constants';

import { saveFeatureFlags } from '../saveFeatureFlags';

vi.mock('~/libs/featureFlags', () => ({ applyFeatureFlags: vi.fn() }));

const applyFlags = vi.mocked(applyFeatureFlags);

describe('saveFeatureFlags', () => {
  beforeEach(() => {
    applyFlags.mockReset();
  });

  it('passes the raw message data to applyFeatureFlags', () => {
    const message: ServerMessage = {
      type: SERVER_MESSAGE_TYPE.FLAGS,
      data: '{"isNeonCardsEnabled":true}',
    };

    saveFeatureFlags(message);

    expect(applyFlags).toHaveBeenCalledOnce();
    expect(applyFlags).toHaveBeenCalledWith(message.data);
  });

  it('delegates without parsing the payload itself', () => {
    saveFeatureFlags({ type: SERVER_MESSAGE_TYPE.FLAGS, data: 'not json' });

    expect(applyFlags).toHaveBeenCalledWith('not json');
  });
});
