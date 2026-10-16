// The public web address of MiMynd, used for links a user taps in an email.
//
// A function request's own origin can be an internal or preview host, and a link
// to one of those lands on an error page — which is what the reminder emails
// used to do. MiMynd has no custom domain, so the published address is always
// the right one. It is written here rather than read from configuration, so the
// link can never come out wrong and no unregistered secret is read.
//
// Same reasoning as PUBLISHED_APP_URL in shared/contactConsent.ts.

export const PUBLISHED_APP_URL = 'https://mimynd.base44.app';

export function appLink(path: string): string {
  return `${PUBLISHED_APP_URL}/${String(path || '').replace(/^\/+/, '')}`;
}