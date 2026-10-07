import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { CONSENT_DECLINED, CONSENT_OK } from '../../shared/contactConsent.ts';
import { hashRecipient } from '../../shared/recipientHash.ts';

// Opened by the contact from the "is this okay?" email. Deliberately public: the
// long random token in the link is the check, so reject a missing or blank one
// and match it exactly. Nothing about the user is shown back.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const params = new URL(req.url).searchParams;
    // The link carries both values; a JSON body is accepted for the same call.
    const body = await req.json().catch(() => null);
    const token = String(params.get('token') || body?.token || '').trim();
    const answer = (params.get('answer') || body?.answer) === 'no' ? 'no' : 'yes';

    if (!token) {
      return page('That link is incomplete', 'Open the link from the MiMynd email again.', 400);
    }

    const contacts = await base44.asServiceRole.entities.EmergencyContact.filter(
      { consent_token: token },
      '-created_date',
      1,
    );
    const contact = (contacts || [])[0];
    if (!contact) {
      return page('That link no longer works', 'Ask them to send a new MiMynd email if you need to change your answer.', 404);
    }

    const declined = answer === 'no';
    await base44.asServiceRole.entities.EmergencyContact.update(contact.id, {
      consent_status: declined ? CONSENT_DECLINED : CONSENT_OK,
      consent_response_date: new Date().toISOString(),
    });

    if (declined) {
      // Kept where the user cannot clear it by editing their contact back to "ok".
      await base44.asServiceRole.entities.ContactOptOut.create({
        owner_id: contact.created_by_id,
        recipient_hash: await hashRecipient(String(contact.consent_email || contact.email || '')),
      });
      return page(
        'Thank you',
        'Thanks for letting us know. MiMynd will not email or text you again about this person. They can still call or text you themselves.',
        200,
      );
    }

    await base44.asServiceRole.entities.ContactOptOut.deleteMany({
      owner_id: contact.created_by_id,
      recipient_hash: await hashRecipient(String(contact.consent_email || contact.email || '')),
    });
    return page('Thank you', 'Thanks for being someone they can turn to. We would only ever get in touch if it looks like they need you.', 200);
  } catch (error: any) {
    return page('Something went wrong', 'Please open the link from the MiMynd email again.', 500);
  }
}

// A plain page in the app's own colours, since the contact is not signed in.
function page(heading: string, message: string, status: number): Response {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>MiMynd</title></head>
<body style="margin:0;background:#f2f0ed;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#14141f">
<div style="max-width:520px;margin:0 auto;padding:40px 20px">
  <div style="background:#c8d1e6;border-radius:16px 16px 0 0;padding:18px 24px;display:flex;align-items:center;gap:12px">
    <img src="https://media.base44.com/images/public/699a08be47a8b2395f1aaece/ea03e0734_MiMyndlogo2.png" alt="MiMynd" width="34" height="34" />
    <span style="color:#1f3a55;font-size:20px;font-weight:800">MiMynd</span>
  </div>
  <div style="background:#ffffff;border-radius:0 0 16px 16px;padding:28px 24px">
    <h1 style="margin:0 0 10px;color:#24405c;font-size:22px;line-height:1.3">${heading}</h1>
    <p style="margin:0;color:#5c6b80;font-size:15px;line-height:1.65">${message}</p>
  </div>
</div>
</body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}