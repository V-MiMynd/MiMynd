import { cleanTemplateName } from './emailText.ts';
import { reserveEmailSlot } from './emailSendLog.ts';
import { hashRecipient } from './recipientHash.ts';

// MiMynd asks a person before it ever contacts them. Adding someone emails them
// to check they are okay being that person's emergency contact; no reply counts
// as a yes, and saying no stops MiMynd contacting them for good.

export const CONSENT_PENDING = 'pending';
export const CONSENT_OK = 'ok';
export const CONSENT_DECLINED = 'declined';

// The consent link is opened by someone who is not signed in, on their own
// device, so it must point at the app's public web address. A function
// request's own origin can be an internal or preview host, and a link to one of
// those is why the buttons used to land on an error page. MiMynd has no custom
// domain, so the published address is always the right one — it is written here
// rather than read from configuration, so the link can never come out wrong.
const PUBLISHED_APP_URL = 'https://mimynd.base44.app';

export function consentAppUrl(): string {
  return PUBLISHED_APP_URL;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function contactEmail(contact: any): string {
  return String(contact?.email || '').trim().toLowerCase();
}

export function isContactEmail(value: any): boolean {
  return EMAIL_RE.test(String(value || '').trim());
}

// True when this address said no. Read from the privileged opt-out record, so
// editing the contact back to "ok" does not undo it.
export async function hasOptedOut(base44: any, ownerId: string, email: string): Promise<boolean> {
  if (!ownerId || !isContactEmail(email)) return false;
  try {
    const rows = await base44.asServiceRole.entities.ContactOptOut.filter(
      { owner_id: ownerId, recipient_hash: await hashRecipient(email) },
      '-created_date',
      1,
    );
    return (rows || []).length > 0;
  } catch {
    // The contact's own answer is still honoured when this lookup cannot run.
    return false;
  }
}

export type ContactConsent = { requested: boolean; blocked: boolean };

// What the texting path needs: they must have been asked, and must not have said no.
export async function canTextContact(base44: any, ownerId: string, contact: any): Promise<ContactConsent> {
  const email = contactEmail(contact);
  const askedForThisAddress = Boolean(contact?.consent_requested_date)
    && String(contact?.consent_email || '').trim().toLowerCase() === email;
  return {
    requested: askedForThisAddress,
    blocked: contact?.consent_status === CONSENT_DECLINED || (await hasOptedOut(base44, ownerId, email)),
  };
}

// Sends the "is this okay?" email and remembers that we asked. Never re-asks
// someone who already said no.
export async function requestContactConsent(
  base44: any,
  user: any,
  contact: any,
  displayName: string,
) {
  const email = contactEmail(contact);
  if (!isContactEmail(email)) {
    throw new Error('Add an email for this contact so we can check with them first.');
  }
  if (contact.consent_status === CONSENT_DECLINED || (await hasOptedOut(base44, user.id, email))) {
    throw new Error('They asked not to be contacted through MiMynd.');
  }

  // Reuse the token when we are asking the same address again, so a link in an
  // earlier email still works instead of going dead. A new address always gets
  // a fresh token, so an old link can never answer for a new address.
  const alreadyAskedThisAddress = Boolean(contact.consent_token)
    && String(contact.consent_email || '').trim().toLowerCase() === email;
  const token = alreadyAskedThisAddress ? String(contact.consent_token) : crypto.randomUUID();
  const base = `${consentAppUrl()}/functions/contactConsentResponse`;
  const link = (answer: string) => `${base}?token=${token}&answer=${answer}`;

  await reserveEmailSlot(base44, user, email);
  // The link must exist before email delivery: a fast click must not arrive
  // before its token is saved. Resending to the same address keeps its answer.
  await base44.asServiceRole.entities.EmergencyContact.update(contact.id, {
    consent_token: token,
    consent_email: email,
    consent_status: alreadyAskedThisAddress ? (contact.consent_status || CONSENT_PENDING) : CONSENT_PENDING,
  });
  await base44.asServiceRole.integrations.Core.SendEmail({
    to: email,
    template_name: 'EmergencyContactConsent',
    variables: {
      contact_name: cleanTemplateName(contact.name, 'there'),
      user_name: cleanTemplateName(displayName, 'Someone you care about'),
      consent_yes_url: link('yes'),
      consent_no_url: link('no'),
    },
    from_name: 'MiMynd',
  });
  // Recorded only once the email is away, so the card never claims we asked
  // when nothing left the app.
  await base44.asServiceRole.entities.EmergencyContact.update(contact.id, {
    consent_requested_date: new Date().toISOString(),
  });
}