import { useServerMessageListener } from './logic/useServerMessageListener';

/**
 * App-level bridge between the api lib's server push stream and the domain
 * Tasks: the Presenter owns the subscription, the View renders nothing.
 */
export const ServerMessageListener = () => {
  useServerMessageListener();

  return null;
};
