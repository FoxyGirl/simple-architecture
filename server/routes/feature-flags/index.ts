export { featureFlagsRouter } from './featureFlags';
// The seeded plain storage object and its reset helper join the router as
// the exported test-reset seams for the app-level suites, mirroring
// `favoritesByEmail` from the favorites route.
export { featureFlags, resetFeatureFlags } from './storage';
