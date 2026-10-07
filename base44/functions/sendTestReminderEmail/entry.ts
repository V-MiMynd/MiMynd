import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Sends the calling user a fixed wellness-reminder test email so they can
// verify their reminder settings. Auth required. Narrow + app-specific: the
// recipient is always the authenticated user's own email and the body is a
// fixed template built from their stored reminder hour/username — the client
// cannot supply a recipient or message, so this can't be abused as a generic
// mailer to burn integration credits.
// The username is a client-writable profile field, so it is escaped before it is
// interpolated into the HTML body rather than being treated as markup.
const escapeHtml = (s: any) =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]!);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const email = user.email;

    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    const profile = profiles && profiles[0];
    const hour = (profile && typeof profile.notification_hour === 'number') ? profile.notification_hour : 20;
    const username = escapeHtml((profile && profile.username) || 'there');
    const hourLabel = `${hour <= 12 ? hour : hour - 12}:00 ${hour < 12 ? 'AM' : 'PM'}`;

    const body = `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#f2f0ed;border-radius:16px;">
      <h2 style="color:#24405c;">Hey ${username}! 👋</h2>
      <p>This is a test of your MiMynd wellness reminder.</p>
      <p>Your reminder is set for <strong>${hourLabel}</strong>. Each day, if you haven't checked in by that time, you'll receive an email like this one.</p>
      <p style="color:#64748b;font-size:13px;">Open MiMynd to log your mood, sleep, and coping tools 💙</p>
    </div>`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      subject: '🐦 MiMynd — Reminder test',
      body,
      from_name: 'MiMynd',
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('sendTestReminderEmail failed:', error);
    return Response.json({ error: 'Could not send the test email right now. Please try again later.' }, { status: 500 });
  }
}