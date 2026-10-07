import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { smsBody } from '../../shared/smsGateway.ts';
import { canTextContact } from '../../shared/contactConsent.ts';
import { sendSms } from '../../shared/smsSender.ts';

// Texts ONE of the signed-in user's own emergency contacts — through Twilio when
// the app has Twilio credentials, otherwise through that contact's carrier
// email-to-SMS gateway. Used by the "Send a test text" button on the contact
// card, and by "Text" on a computer — where there is no messages app to hand the
// number to, so the message is sent for real instead.
//
// Only ever touches the caller's own contact: ownership is verified in the query,
// never assumed. The message is a fixed, pre-written line — no user-supplied text
// is routed to the recipient.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const contactId = String(body?.contact_id || '').trim();
    const kind = body?.kind === 'test' ? 'test' : 'reach_out';
    if (!contactId) {
      return Response.json({ sent: false, error: 'Missing contact.' }, { status: 400 });
    }

    // Only ever the caller's own contacts — resolve the target from that small
    // owned set instead of trusting an id on its own.
    const contacts = await base44.entities.EmergencyContact.filter(
      { created_by: user.email },
      'sort_order',
      10,
    );
    const contact = (contacts || []).find((c) => c.id === contactId);
    if (!contact) {
      return Response.json({ sent: false, error: 'Contact not found.' }, { status: 404 });
    }

    if (!String(contact.phone || '').trim()) {
      return Response.json({
        sent: false,
        error: 'Add a phone number for this contact to send them a text.',
      });
    }

    // Their contacts know the name they chose on the emergency contacts card,
    // not their MiMynd username or the name on their account.
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email }, '-created_date', 1);
    const displayName = (profiles?.[0]?.contact_name || '').trim() || user.full_name || 'Your friend';

    const result = await sendSms(base44, {
      phone: contact.phone,
      carrier: contact.carrier,
      text: smsBody(kind, contact.name, displayName),
      userEmail: user.email,
      kind,
      consent: await canTextContact(base44, user.id, contact),
    });

    if (!result.sent) return Response.json({ sent: false, error: result.error });
    return Response.json({ sent: true });
  } catch (error) {
    return Response.json({ sent: false, error: error.message }, { status: 500 });
  }
}