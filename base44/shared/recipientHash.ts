// Addresses are only ever stored hashed in abuse-control records, so a log or an
// opt-out never holds the contact's own address.
export async function hashRecipient(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(String(value || '').trim().toLowerCase()),
  );
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}