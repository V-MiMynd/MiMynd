// Allowlist of legitimate Web Push service domains. A Web Push subscription
// endpoint must be HTTPS and hosted on one of these vendor domains; anything
// else (localhost, private IPs, cloud metadata, arbitrary URLs) is rejected to
// prevent SSRF via user-controlled subscription objects.
const ALLOWED_HOST_SUFFIXES = [
  'fcm.googleapis.com',           // Firebase Cloud Messaging (Chrome / Android)
  'fcm.googleapis.com.',          // FQDN form
  'android.googleapis.com',       // legacy FCM
  'push.apple.com',               // Apple Push Notification service
  'push.sandbox.apple.com',       // APNs sandbox
  'updates.push.services.mozilla.com', // Mozilla Firefox
  'notify.windows.com',          // Microsoft Edge / Windows push
  'chrome.googleapis.com',        // newer Chrome push
];

function hostMatches(host: string): boolean {
  const h = host.toLowerCase();
  return ALLOWED_HOST_SUFFIXES.some((s) => h === s || h.endsWith('.' + s));
}

// Returns a human-readable error string when invalid, or null when valid.
export function validatePushSubscription(sub: any): string | null {
  if (!sub || typeof sub !== 'object') return 'Invalid subscription';
  const endpoint = sub.endpoint;
  if (typeof endpoint !== 'string' || endpoint.length === 0) return 'Missing endpoint';
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return 'Malformed endpoint';
  }
  if (url.protocol !== 'https:') return 'Endpoint must be HTTPS';
  if (url.username || url.password || (url.port && url.port !== '443')) return 'Invalid endpoint authority';
  const host = url.hostname;
  if (!host) return 'Missing endpoint host';
  // Block obvious local/private/metadata targets even if a suffix slipped through.
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '169.254.169.254' || // cloud metadata
    host.endsWith('.localhost') ||
    /^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(host)
  ) {
    return 'Disallowed endpoint host';
  }
  if (!hostMatches(host)) return 'Endpoint is not a recognized push service';
  return null;
}