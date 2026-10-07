import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cleanTemplateName } from '../../shared/emailText.ts';
import { smsBody } from '../../shared/smsGateway.ts';
import { sendSms } from '../../shared/smsSender.ts';

// Called by the app when the signed-in user's recent writing shows a worrying
// signal — a stated plan, a severe journal entry, a crisis phrase in a daily
// check-in note, or a run of consistently bad moods. Alerts each of their saved
// emergency contacts, by email and by text, so it lands even if they never open
// email. Runs strictly for the calling user and only touches their own contacts;
// the journal content itself is never sent.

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

    // The name the user chose on their emergency contacts card is what their
    // contacts see in the email and the text; the account name is the fallback.
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email }, '-created_date', 1);
    const userName = (profiles?.[0]?.contact_name || '').trim() || user.full_name || 'Someone you care about';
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
              contact_name: cleanTemplateName(contact.name, 'there'),
              user_name: cleanTemplateName(userName, 'Someone you care about'),
              // The automatic alert adds no words of its own to the email.
              note_sentence: '',
            },
            from_name: 'MiMynd',
          });
          notified++;
        } catch {
          /* skip this contact and continue with the rest */
        }
      }

      if (String(contact.phone || '').trim()) {
        const result = await sendSms(base44, {
          phone: contact.phone,
          carrier: contact.carrier,
          text: smsBody('alert', contact.name, userName),
          userEmail: user.email,
          kind: 'alert',
        });
        if (result.sent) texted++;
      }
    }

    return Response.json({ notified, texted, total: contacts.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}