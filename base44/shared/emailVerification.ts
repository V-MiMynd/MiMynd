// Shared helpers for the email 2-step check used at sign-in.
//
// The 6-digit code is never stored: only a SHA-256 hash of the user id plus the
// code is kept, so a stored record can never be read back into a working code.
// Kept in one place because both the send and the verify functions depend on the
// exact same code format and hashing.

export const CODE_TTL_MS = 15 * 60 * 1000; // a code is good for 15 minutes
export const MAX_ATTEMPTS = 5;              // wrong tries allowed per code
export const RESEND_COOLDOWN_MS = 60 * 1000; // minimum gap between emails

// A 6-digit code, including leading zeros.
export function generateCode(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, '0');
}

// Ties the code to the user, so a code can't be replayed for a different account.
export async function hashCode(ownerId: string, code: string): Promise<string> {
  const data = new TextEncoder().encode(`${ownerId}:${code}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Shows which inbox the code went to without echoing the whole address.
export function maskEmail(email: string): string {
  const [name, domain] = String(email || '').split('@');
  if (!name || !domain) return '';
  return `${name.slice(0, 1)}${'*'.repeat(Math.max(name.length - 1, 1))}@${domain}`;
}