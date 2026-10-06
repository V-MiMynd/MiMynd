import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Emails ONE of the signed-in user's own emergency contacts, using the same
// check-in email the automatic crisis alert sends — so a tap on "Email" reaches
// the contact for real, the way the alert does, instead of only copying the
// address. Used by the Email button on the contact card and the contacts popup.
//
// Only ever touches the caller's own contact: ownership is verified in the query,
// never assumed. No journal or check-in content is included.

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const contactId = String(body?.contact_id || '').trim();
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

    const email = String(contact.email || '').trim();
    if (!EMAIL_RE.test(email)) {
      return Response.json({
        sent: false,
        error: 'Add an email address for this contact to email them.',
      });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      template_name: 'EmergencyCheckIn',
      variables: {
        contact_name: contact.name || 'there',
        user_name: user.full_name || 'Someone you care about',
      },
      from_name: 'MiMynd',
    });

    return Response.json({ sent: true });
  } catch (error) {
    return Response.json({ sent: false, error: error.message }, { status: 500 });
  }
}