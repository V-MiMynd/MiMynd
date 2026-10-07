import { cleanTemplateName } from './emailText.ts';

// Shared gate for manual and automatic alerts. Address-based limits survive
// deleting/recreating a contact; failures in bookkeeping must prevent delivery.
export async function sendEmergencyEmail(base44: any, user: any, contact: any, displayName: string, noteSentence = '') {
  if (!user?.id || contact.created_by_id !== user.id) throw new Error('Contact not found.');
  const email = String(contact.email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Invalid contact email.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
  const recipientHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  // This privileged log is abuse-control data, inaccessible to regular users.
  const logs = base44.asServiceRole.entities.EmergencyEmailSendLog;
  const [ownerCount, recipientCount] = await Promise.all([
    logs.count({ owner_id: user.id, created_date: { $gte: since } }),
    logs.count({ recipient_hash: recipientHash, created_date: { $gte: since } }),
  ]);
  if (ownerCount >= 15 || recipientCount >= 3) {
    throw new Error('The check-in email limit has been reached. Call or text this contact from your phone instead.');
  }
  // Reserve an attempt before delivery; rejected sends also consume the limit.
  await logs.create({ owner_id: user.id, recipient_hash: recipientHash });
  await base44.asServiceRole.integrations.Core.SendEmail({
    to: email,
    template_name: 'EmergencyCheckIn',
    variables: {
      contact_name: cleanTemplateName(contact.name, 'there'),
      user_name: cleanTemplateName(displayName, 'Someone you care about'),
      note_sentence: noteSentence,
    },
    from_name: 'MiMynd',
  });
}