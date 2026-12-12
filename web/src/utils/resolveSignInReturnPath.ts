import { HOME_PATH } from '~/constants';

/**
 * The router location state a guarded route hands to the sign-in page when it
 * redirects a signed-out visitor: the in-app path to return to after a
 * successful sign-in.
 */
export type SignInRedirectState = {
  from: string;
};

/**
 * Resolves the destination of the sign-in flow: the in-app path a route
 * guard stored in the location state when it redirected the visitor to the
 * Sign In page, or the bare Home when the page was opened directly. Only a
 * same-app absolute path is accepted, so crafted state cannot send the
 * browser off-site.
 */
export const resolveSignInReturnPath = (state: unknown): string => {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return HOME_PATH;
  }

  const { from } = state as { from: unknown };

  if (
    typeof from !== 'string' ||
    !from.startsWith('/') ||
    from.startsWith('//') ||
    from.includes('\\')
  ) {
    return HOME_PATH;
  }

  return from;
};
