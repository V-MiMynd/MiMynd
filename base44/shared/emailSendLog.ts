import { hashRecipient } from './recipientHash.ts';

// Ceilings on how much mail one account can push out in a day, and how often the
// same address can be written to. Address-based limits survive deleting and
// recreating a contact. Both counters live in a log regular users cannot read.
export const EMAIL_DAILY_CAP = 15;
export const EMAIL_PER_RECIPIENT_CAP = 3;

// Counts this send against both ceilings, or throws. A rejected send still
// consumes its slot, so repeated attempts cannot outrun the limits.
export async function reserveEmailSlot(base44: any, user: any, email: string) {
  const recipientHash = await hashRecipient(email);
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const logs = base44.asServiceRole.entities.EmergencyEmailSendLog;
  const [ownerCount, recipientCount] = await Promise.all([
    logs.count({ owner_id: user.id, created_date: { $gte: since } }),
    logs.count({ recipient_hash: recipientHash, created_date: { $gte: since } }),
  ]);
  if (ownerCount >= EMAIL_DAILY_CAP || recipientCount >= EMAIL_PER_RECIPIENT_CAP) {
    throw new Error('The email limit has been reached for now. Call or text this contact from your phone instead.');
  }
  await logs.create({ owner_id: user.id, recipient_hash: recipientHash });
}