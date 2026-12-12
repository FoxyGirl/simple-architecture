export { analyticsRouter } from './analytics';
// The attribution vocabulary joins the router as part of the module's
// public data contract — the wire `kind`/`userKind` values the app-level
// suites assert against.
export { ANALYTICS_USER_KIND } from './constants';
// The plain storage object and its reset helper join the router as the
// exported test-reset seams for the app-level suites, mirroring
// `favoritesByEmail` from the favorites route.
export { eventsByUserId, resetAnalyticsEvents } from './storage';
