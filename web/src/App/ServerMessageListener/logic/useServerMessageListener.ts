import { useEffect } from 'react';

import { subscribeToServerMessages } from '~/libs/api';

import { sortMessages } from './tasks/sortMessages';

/**
 * Subscribes the app to the shared server message stream for the component's
 * lifetime and routes every message through `sortMessages`. The Task signature
 * matches the handler, so it is wired as the callback directly; the effect
 * exposes nothing to the View and its unsubscribe ref-counts the connection.
 */
export const useServerMessageListener = (): void => {
  useEffect(() => subscribeToServerMessages(sortMessages), []);
};
