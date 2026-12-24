import { ANALYTICS_EVENT } from '~/libs/analytics';

const text = (payload: Record<string, unknown>, key: string): string => {
  const value = payload[key];

  return value === undefined || value === null ? '' : String(value);
};

/**
 * The human-readable description of one stored event (PRD 015): an
 * `event name -> template` mapping over the catalog with the stamped payload
 * substituted in ("Performed a search: \"breaking bad\""). Names the catalog
 * does not know render as-is, so events from older clients stay visible.
 */
export const describeEvent = (
  name: string,
  payload: Record<string, unknown>,
): string => {
  if (name === ANALYTICS_EVENT.APP_BOOT) return 'App session started';
  if (name === ANALYTICS_EVENT.PAGE_VIEW) {
    return `Opened the page ${text(payload, 'path')}`;
  }
  if (name === ANALYTICS_EVENT.SEARCH_INPUT) {
    return `Typed a search: "${text(payload, 'query')}"`;
  }
  if (name === ANALYTICS_EVENT.SEARCH_SUBMIT) {
    return `Performed a search: "${text(payload, 'query')}"`;
  }
  if (name === ANALYTICS_EVENT.GENRE_FILTER_CHANGE) {
    return `Changed the genre filter to ${text(payload, 'genre')}`;
  }
  if (name === ANALYTICS_EVENT.PAGE_CHANGE) {
    return `Moved to page ${text(payload, 'page')}`;
  }
  if (name === ANALYTICS_EVENT.SHOW_DETAILS_OPEN) {
    return `Opened details for ${text(payload, 'showName')}`;
  }
  if (name === ANALYTICS_EVENT.SHOW_EXTERNAL_LINK_CLICK) {
    return `Clicked an external link for ${text(payload, 'showName')}`;
  }
  if (name === ANALYTICS_EVENT.FAVORITE_ADD) {
    return `Added to favorites: ${text(payload, 'showName')}`;
  }
  if (name === ANALYTICS_EVENT.FAVORITE_REMOVE) {
    return `Removed from favorites: ${text(payload, 'showName')}`;
  }
  if (name === ANALYTICS_EVENT.SIGN_IN) return 'Signed in';
  if (name === ANALYTICS_EVENT.SIGN_IN_ERROR) {
    return `Sign-in failed: ${text(payload, 'message')}`;
  }
  if (name === ANALYTICS_EVENT.SIGN_OUT) return 'Signed out';
  if (name === ANALYTICS_EVENT.FLAG_CREATE) {
    return `Created a feature flag: ${text(payload, 'flagName')}`;
  }
  if (name === ANALYTICS_EVENT.FLAG_TOGGLE) {
    return `Toggled a feature flag: ${text(payload, 'flagName')}`;
  }
  if (name === ANALYTICS_EVENT.FLAG_DELETE) {
    return `Deleted a feature flag: ${text(payload, 'flagName')}`;
  }
  if (name === ANALYTICS_EVENT.ANALYTICS_USER_SELECT) {
    return `Selected "${text(payload, 'userId')}" in Analytics`;
  }
  if (name === ANALYTICS_EVENT.TICKET_FLOW_START) {
    return `Started buying a ticket for ${text(payload, 'showName')}`;
  }
  if (name === ANALYTICS_EVENT.TICKET_HALL_SELECT) {
    return `Chose the hall ${text(payload, 'hallName')}`;
  }
  if (name === ANALYTICS_EVENT.TICKET_SHOWTIME_SELECT) {
    return `Chose the showtime ${text(payload, 'showtimeLabel')}`;
  }
  if (name === ANALYTICS_EVENT.TICKET_SEAT_SELECT) {
    const verb = payload['selected'] === false ? 'Deselected' : 'Selected';

    return `${verb} seat ${text(payload, 'seat')} (${text(payload, 'seatCount')} selected)`;
  }
  if (name === ANALYTICS_EVENT.TICKET_PURCHASE_ERROR) {
    return `Ticket purchase failed: ${text(payload, 'message')}`;
  }
  if (name === ANALYTICS_EVENT.TICKET_SUMMARY_OPEN) {
    return `Opened the purchase summary for ${text(payload, 'showName')} — ${text(payload, 'hallName')}, ${text(payload, 'showtimeLabel')}, ${text(payload, 'seatCount')} seats`;
  }
  if (name === ANALYTICS_EVENT.TICKET_PURCHASED) {
    const seats = text(payload, 'seats') || text(payload, 'seat');
    const count = text(payload, 'ticketCount');
    const seatLabel =
      count === '' || count === '1'
        ? `seat ${seats}`
        : `seats ${seats} (${count} tickets)`;

    return `Bought a ticket for ${text(payload, 'showName')} — ${text(payload, 'hallName')}, ${text(payload, 'showtimeLabel')}, ${seatLabel}`;
  }

  return name;
};
