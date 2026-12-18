/**
 * The single source of the app's analytics event names (PRD 015): every
 * tracking call site names its event through this catalog, and no
 * event-name string literal may appear anywhere else in `web/src` (the
 * catalog suite proves it). The names travel verbatim to the ingest
 * endpoint and back to the viewer Timeline's description templates.
 */
export const ANALYTICS_EVENT = {
  APP_BOOT: 'app_boot',
  PAGE_VIEW: 'page_view',
  SEARCH_INPUT: 'search_input',
  SEARCH_SUBMIT: 'search_submit',
  GENRE_FILTER_CHANGE: 'genre_filter_change',
  PAGE_CHANGE: 'page_change',
  SHOW_DETAILS_OPEN: 'show_details_open',
  SHOW_EXTERNAL_LINK_CLICK: 'show_external_link_click',
  FAVORITE_ADD: 'favorite_add',
  FAVORITE_REMOVE: 'favorite_remove',
  SIGN_IN: 'sign_in',
  SIGN_IN_ERROR: 'sign_in_error',
  SIGN_OUT: 'sign_out',
  FLAG_CREATE: 'flag_create',
  FLAG_TOGGLE: 'flag_toggle',
  FLAG_DELETE: 'flag_delete',
  ANALYTICS_USER_SELECT: 'analytics_user_select',
  TICKET_FLOW_START: 'ticket_flow_start',
  TICKET_HALL_SELECT: 'ticket_hall_select',
  TICKET_SHOWTIME_SELECT: 'ticket_showtime_select',
  TICKET_SEAT_SELECT: 'ticket_seat_select',
  TICKET_PURCHASE_ERROR: 'ticket_purchase_error',
  TICKET_SUMMARY_OPEN: 'ticket_summary_open',
  TICKET_PURCHASED: 'ticket_purchased',
} as const;

/** The union of every catalog event name, derived from the constant. */
export type AnalyticsEventName =
  (typeof ANALYTICS_EVENT)[keyof typeof ANALYTICS_EVENT];
