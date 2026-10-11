import { cleanTemplateName } from './emailText.ts';
import { reserveEmailSlot } from './emailSendLog.ts';
import { CONSENT_DECLINED, contactEmail, hasOptedOut, isContactEmail } from './contactConsent.ts';

export const NO_CONTACT_MESSAGE =
  'This contact asked not to be contacted through MiMynd. Call or text them from your own phone instead.';

// Shared gate for manual and automatic alerts: the caller's own contact, a real
// address, and no request from that person to be left alone.
export async function sendEmergencyEmail(base44: any, user: any, contact: any, displayName: string, noteSentence = '', options: { weeklyAlert?: 'normal' | 'severe' } = {}) {
  if (!user?.id || contact.created_by_id !== user.id) throw new Error('Contact not found.');
  const email = contactEmail(contact);
  if (!isContactEmail(email)) throw new Error('Invalid contact email.');
  if (contact.consent_status === CONSENT_DECLINED || (await hasOptedOut(base44, user.id, email))) {
    throw new Error(NO_CONTACT_MESSAGE);
  }
  await reserveEmailSlot(base44, user, email, options);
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