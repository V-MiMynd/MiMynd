// The younger path: what a MiMynd user under 13 can reach.
//
// Under-13 users are inside the app, but only the safer half of it. Everything
// else redirects to their own dashboard. Kept in one place so the dashboard,
// the navigation and the route guard can never drift apart.

export const YOUNGER_PATHS = [
  '/',
  '/Feelings',
  '/CopingMechanisms',
  '/CrisisSupport',
  '/FeedbackImpact',
  '/Profile',
  '/EmergencyContactSetup',
  '/AgeGate',
  '/VerifyEmail',
  '/PrivacyPolicy',
  '/TermsOfService',
];

// True when this location is one the younger path is allowed to show.
export function isYoungerPathAllowed(pathname) {
  const path = (pathname || '/').replace(/\/+$/, '') || '/';
  return YOUNGER_PATHS.includes(path);
}