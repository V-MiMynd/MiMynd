import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from 'base44:runtime';
import { verifyWorkflowTrigger } from '../../shared/verifyTriggerToken.ts';

// Scheduled task (invoked by the BedtimeReminderDispatch workflow).
// For each user who set a bedtime and enabled email reminders: when their local
// clock hour equals their bedtime hour AND they haven't been nudged yet today
// (their local date), send a "time to wind down" email. Runs hourly so it covers
// every timezone / chosen bedtime exactly once per day.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Only the scheduled workflow (passing the shared trigger token) or an admin
    // may run this mass-email function — blocks anonymous external callers.
    const { ok } = await verifyWorkflowTrigger(req, base44);
    if (!ok) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const now = new Date();
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({
      notification_consent: true,
    });

    const baseUrl =
      secrets.get('APP_PUBLIC_URL') ||
      req.headers.get('Base44-Api-Url') ||
      (() => { try { return new URL(req.url).origin; } catch { return ''; } })();
    const appUrl = `${baseUrl.replace(/\/+$/, '')}/SchoolModeHub`;

    const AMP = String.fromCharCode(38); // '&'
    const escapeHtml = (s: any) =>
      String(s ?? '').replace(/[&<>"']/g, (ch) => ({
        '&': AMP + 'amp;', '<': AMP + 'lt;', '>': AMP + 'gt;', '"': AMP + 'quot;', "'": AMP + '#39;',
      })[ch]!);

    let sentCount = 0;
    for (const p of profiles) {
      try {
        if (!p.user_email) continue;
        if (!p.bedtime) continue;
        if (p.notification_type !== 'email' && p.notification_type !== 'both') continue;

        const offset = p.user_timezone_offset || 0;
        const local = new Date(now.getTime() + offset * 3600 * 1000);
        const localHour = local.getUTCHours();
        const bedtimeHour = parseInt(String(p.bedtime).split(':')[0], 10);
        if (Number.isNaN(bedtimeHour) || localHour !== bedtimeHour) continue;

        const localDate = local.toISOString().split('T')[0];
        if (p.bedtime_reminder_date === localDate) continue;

        const name = escapeHtml(p.username || 'there');
        const bed = escapeHtml(p.bedtime);
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: p.user_email,
          subject: `FlockMind — it's ${bed}, time to wind down 🌙`,
          body: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#fafafa;border-radius:16px;">
            <div style="text-align:center;margin-bottom:24px;">
              <h1 style="font-size:22px;font-weight:800;color:#1e293b;margin:12px 0 4px;">Hey ${name}!</h1>
              <p style="color:#64748b;font-size:15px;margin:0;">It's ${bed} — your body needs rest now.</p>
            </div>
            <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);border-radius:12px;padding:20px;color:white;margin-bottom:20px;">
              <p style="margin:0;font-size:16px;font-weight:600;">Phone in another room. You're done for tonight.</p>
              <p style="margin:8px 0 0;font-size:13px;opacity:.85;">Your brain consolidates what you studied while you sleep. An all-nighter erases much of it — 7-8 hours IS studying.</p>
            </div>
            <a href="${appUrl}" style="display:inline-block;margin:18px auto 0;padding:12px 28px;background:linear-gradient(135deg,#7c3aed,#a855f7);color:white;font-weight:700;font-size:15px;border-radius:999px;text-decoration:none;text-align:center;">Open FlockMind</a>
            <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:24px;">You set a bedtime reminder in School Mode. Change it anytime in School → Tonight.</p>
          </div>`,
          from_name: 'FlockMind',
        });

        await base44.asServiceRole.entities.UserProfile.update(p.id, {
          bedtime_reminder_date: localDate,
        });
        sentCount++;
      } catch {
        /* skip this user on error, continue with the rest */
      }
    }

    return Response.json({ sent: sentCount });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});