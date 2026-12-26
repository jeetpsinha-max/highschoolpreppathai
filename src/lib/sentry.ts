/** The parts of Sentry the app uses. In a file of their own so the build leaves out the rest, such as screen recording. */
export { captureException, dedupeIntegration, eventFiltersIntegration, globalHandlersIntegration, init } from "@sentry/browser";
