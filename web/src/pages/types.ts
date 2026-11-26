/**
 * Router navigation state carried by the entries that detour away from the
 * HomePage — Favorites and Sign In. `fromHome` remembers the HomePage URL the
 * entry was opened from, so either exit can restore that exact view. It lives
 * in Router state, not the Entity, so it also survives a page reload.
 */
export type HomeReturnState = {
  fromHome: string;
};
