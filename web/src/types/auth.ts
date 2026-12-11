/** The auth endpoints' session envelope: the signed-in email or `null`. */
export type AuthSession = {
  email: string | null;
};
