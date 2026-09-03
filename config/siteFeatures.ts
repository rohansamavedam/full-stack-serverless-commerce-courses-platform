/**
 * Public website features that are temporarily unavailable.
 *
 * Keep these switches in one place so the preserved pages and navigation can be
 * restored without rebuilding the feature implementations.
 */
export const SITE_FEATURES = {
  coaching: false,
  courses: false,
  events: false,
  customerSignIn: false,
} as const;
