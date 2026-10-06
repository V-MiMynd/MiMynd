import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { gatewayAddress, smsBody } from '../../shared/smsGateway.ts';

// Called by the app when the signed-in user's recent journal shows an extreme
// signal (a stated plan / imminent intent). Alerts each of their saved emergency
// contacts — by email, and by text through the contact's carrier email-to-SMS
// gateway, so it lands even if they never open email. Runs strictly for the
// calling user and only touches their own contacts; the journal content itself is
// never sent.

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const contacts = await base44.entities.EmergencyContact.filter(
      { created_by: user.email },
      'sort_order',
      10,
    );
    if (!contacts || contacts.length === 0) {
      return Response.json({ notified: 0, texted: 0, total: 0 });
    }

    const userName = user.full_name || 'Someone you care about';
    let notified = 0;
    let texted = 0;

    for (const contact of contacts) {
      const email = String(contact.email || '').trim();
      if (EMAIL_RE.test(email)) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: email,
            template_name: 'EmergencyCheckIn',
            variables: {
              contact_name: contact.name || 'there',
              user_name: userName,
            },
            from_name: 'MiMynd',
          });
          notified++;
        } catch {
          /* skip this contact and continue with the rest */
        }
      }

      const to = gatewayAddress(contact.phone, contact.carrier);
      if (to) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to,
            subject: 'MiMynd',
            text: smsBody('alert', contact.name, userName),
            from_name: 'MiMynd',
          });
          texted++;
        } catch {
          /* skip this contact and continue with the rest */
        }
      }
    }

    return Response.json({ notified, texted, total: contacts.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}