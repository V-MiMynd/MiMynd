import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { gatewayAddress, smsBody } from '../../shared/smsGateway.ts';

// Texts ONE of the signed-in user's own emergency contacts, through that
// contact's carrier email-to-SMS gateway. Used by the "Send a test text" button
// on the contact card, and by "Text" on a computer — where there is no messages
// app to hand the number to, so the message is sent for real instead.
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

    // Only ever the caller's own contacts, and at most two of them — so resolve
    // the target from that small owned set instead of trusting an id on its own.
    const contacts = await base44.entities.EmergencyContact.filter(
      { created_by: user.email },
      'sort_order',
      10,
    );
    const contact = (contacts || []).find((c) => c.id === contactId);
    if (!contact) {
      return Response.json({ sent: false, error: 'Contact not found.' }, { status: 404 });
    }

    const to = gatewayAddress(contact.phone, contact.carrier);
    if (!to) {
      return Response.json({
        sent: false,
        error: contact.carrier
          ? 'We cannot text that number. Check the phone number and carrier.'
          : 'Add this contact\u2019s mobile carrier to send texts from a computer.',
      });
    }

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to,
        subject: 'MiMynd',
        text: smsBody(kind, contact.name, user.full_name || 'Your friend'),
        from_name: 'MiMynd',
      });
    } catch (sendError) {
      console.error('sendContactSms delivery failed', sendError);
      return Response.json({ sent: false, error: 'Could not send that text right now.' });
    }

    return Response.json({ sent: true });
  } catch (error) {
    return Response.json({ sent: false, error: error.message }, { status: 500 });
  }
}