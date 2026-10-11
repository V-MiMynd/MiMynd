import { hashRecipient } from './recipientHash.ts';

// Ceilings on how much mail one account can push out in a day, and how often the
// same address can be written to. Address-based limits survive deleting and
// recreating a contact. Both counters live in a log regular users cannot read.
export const EMAIL_DAILY_CAP = 15;
export const EMAIL_PER_RECIPIENT_CAP = 3;

// The automatic "check in on someone" reminder is throttled per recipient per
// week so a contact never gets spammed when things are merely rough: a softer
// signal (a crisis phrase in a daily note, or a run of bad moods) sends at most
// one check-in email a week. A real crisis (suicide, self-harm, severe
// hopelessness, loneliness, or a stated plan) bypasses this weekly cap so a
// fresh email goes out every time it shows up again. Manual emails a user
// sends themselves are not subject to this weekly cap.
export const ALERT_WEEKLY_CAP_NORMAL = 1;
export const ALERT_WEEKLY_CAP_SEVERE = 2;

type SlotOptions = { weeklyAlert?: 'normal' | 'severe' };

// Counts this send against both ceilings, or throws. A rejected send still
// consumes its slot, so repeated attempts cannot outrun the limits. When
// `weeklyAlert` is set (the automatic check-in reminder path), the same send is
// also counted against the per-recipient weekly cap.
export async function reserveEmailSlot(base44: any, user: any, email: string, options: SlotOptions = {}) {
  const recipientHash = await hashRecipient(email);
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const weekSince = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const logs = base44.asServiceRole.entities.EmergencyEmailSendLog;
  const [ownerCount, recipientCount, weekCount] = await Promise.all([
    logs.count({ owner_id: user.id, created_date: { $gte: since } }),
    logs.count({ recipient_hash: recipientHash, created_date: { $gte: since } }),
    options.weeklyAlert
      ? logs.count({ recipient_hash: recipientHash, created_date: { $gte: weekSince } })
      : Promise.resolve(0),
  ]);
  if (ownerCount >= EMAIL_DAILY_CAP || recipientCount >= EMAIL_PER_RECIPIENT_CAP) {
    throw new Error('The email limit has been reached for now. Call or text this contact from your phone instead.');
  }
  if (options.weeklyAlert) {
    const cap = options.weeklyAlert === 'severe' ? ALERT_WEEKLY_CAP_SEVERE : ALERT_WEEKLY_CAP_NORMAL;
    if (weekCount >= cap) {
      throw new Error('This contact was already sent a check-in reminder this week.');
    }
  }
  await logs.create({ owner_id: user.id, recipient_hash: recipientHash });
}