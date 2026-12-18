export { cinemasRouter } from './cinemas';
export { ticketsRouter } from './tickets';
// The per-email plain storage list joins the routers as the exported
// test-reset seam for the app-level suites, mirroring `favoritesByEmail`.
export { resetTickets, ticketsByEmail } from './storage';
