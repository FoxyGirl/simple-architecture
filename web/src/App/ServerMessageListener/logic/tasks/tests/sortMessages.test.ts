import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ServerMessage } from '~/libs/api';

import { SERVER_MESSAGE_TYPE } from '~/constants';

import { saveFeatureFlags } from '../saveFeatureFlags';
import { sortMessages } from '../sortMessages';

vi.mock('../saveFeatureFlags', () => ({ saveFeatureFlags: vi.fn() }));

const saveFlags = vi.mocked(saveFeatureFlags);

describe('sortMessages', () => {
  beforeEach(() => {
    saveFlags.mockReset();
  });

  it('routes a flags message to saveFeatureFlags', () => {
    const message: ServerMessage = {
      type: SERVER_MESSAGE_TYPE.FLAGS,
      data: '{"isNeonCardsEnabled":true}',
    };

    sortMessages(message);

    expect(saveFlags).toHaveBeenCalledOnce();
    expect(saveFlags).toHaveBeenCalledWith(message);
  });

  it('ignores an unknown message type', () => {
    sortMessages({ type: 'unknown', data: '{}' });

    expect(saveFlags).not.toHaveBeenCalled();
  });
});
