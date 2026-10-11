import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { sendEmergencyEmail } from '../../shared/emergencyEmail.ts';
import { smsBody } from '../../shared/smsGateway.ts';
import { sendSms } from '../../shared/smsSender.ts';
import { canTextContact } from '../../shared/contactConsent.ts';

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

    const body = await req.json().catch(() => ({}));
    // "Crisis" means a recent journal entry showed suicide, self-harm, severe
    // hopelessness or loneliness, or a stated plan. In that case a fresh
    // check-in email goes out every time it shows up again (bounded only by the
    // daily and per-recipient caps). Anything softer (a crisis phrase in a
    // daily note, or a run of bad moods) is capped at one check-in email a
    // week per contact.
    const crisis = !!(body && body.crisis);

    const contacts = await base44.entities.EmergencyContact.filter(
      { created_by_id: user.id },
      'sort_order',
      10,
    );
    if (!contacts || contacts.length === 0) {
      return Response.json({ notified: 0, texted: 0, total: 0 });
    }

    // The name the user chose on their emergency contacts card is what their
    // contacts see in the email and the text; the account name is the fallback.
    const profiles = await base44.entities.UserProfile.filter({ created_by_id: user.id }, '-created_date', 1);
    const userName = (profiles?.[0]?.contact_name || '').trim() || user.full_name || 'Someone you care about';
    let notified = 0;
    let texted = 0;
    // Which contacts were actually reached (name + how), so the user can be
    // told who was alerted on their behalf.
    const alertedContacts: { name: string; channel: string }[] = [];

    for (const contact of contacts) {
      const email = String(contact.email || '').trim();
      let sentEmail = false;
      if (EMAIL_RE.test(email)) {
        try {
          await sendEmergencyEmail(base44, user, contact, userName, '', { weeklyAlert: crisis ? undefined : 'normal' });
          notified++;
          sentEmail = true;
        } catch {
          /* over the weekly cap, or this contact was skipped — continue */
        }
      }

      let sentText = false;
      if (String(contact.phone || '').trim()) {
        const result = await sendSms(base44, {
          phone: contact.phone,
          carrier: contact.carrier,
          text: smsBody('alert', contact.name, userName),
          userEmail: user.email,
          kind: 'alert',
          consent: await canTextContact(base44, user.id, contact),
        });
        if (result.sent) {
          texted++;
          sentText = true;
        }
      }

      if (sentEmail || sentText) {
        const channel = sentEmail && sentText ? 'email and text' : sentEmail ? 'email' : 'text';
        alertedContacts.push({ name: (String(contact.name || '').trim() || 'your contact'), channel });
      }
    }

    return Response.json({ notified, texted, total: contacts.length, contacts: alertedContacts, crisis });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}