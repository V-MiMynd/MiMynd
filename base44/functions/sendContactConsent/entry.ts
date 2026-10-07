import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { requestContactConsent } from '../../shared/contactConsent.ts';

// Emails one of the signed-in user's own contacts to check they are okay being
// their emergency contact. Sent when a contact is added or edited, and offered
// again from the contact card. Only ever touches the caller's own contact.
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
      { created_by_id: user.id },
      'sort_order',
      10,
    );
    const contact = (contacts || []).find((c) => c.id === contactId);
    if (!contact) {
      return Response.json({ sent: false, error: 'Contact not found.' }, { status: 404 });
    }

    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email }, '-created_date', 1);
    const displayName = (profiles?.[0]?.contact_name || '').trim() || user.full_name || 'Someone you care about';

    try {
      // The link has to come back to the app's own public address, not to the
      // address this call happened to arrive on (an internal or preview host
      // makes the buttons land on an error page for the contact).
      await requestContactConsent(base44, user, contact, displayName, secrets.get('APP_PUBLIC_URL') || '');
    } catch (e: any) {
      return Response.json({ sent: false, error: e?.message || 'Could not send that message.' });
    }

    return Response.json({ sent: true });
  } catch (error: any) {
    return Response.json({ sent: false, error: error.message }, { status: 500 });
  }
}