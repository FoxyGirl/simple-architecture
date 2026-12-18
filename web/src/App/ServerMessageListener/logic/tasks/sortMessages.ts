import type { ServerMessage } from '~/libs/api';

import { SERVER_MESSAGE_TYPE } from '~/constants';

import { saveFeatureFlags } from './saveFeatureFlags';

/**
 * Routes one server message to the Task that owns its domain. Unknown message
 * types are ignored: only the app knows what each wire event means, and every
 * future type adds one case plus one Task here.
 */
export const sortMessages = (message: ServerMessage): void => {
  switch (message.type) {
    case SERVER_MESSAGE_TYPE.FLAGS:
      saveFeatureFlags(message);
      break;
  }
};
