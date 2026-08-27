import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from 'base44:runtime';
import { verifyWorkflowTrigger } from '../../shared/verifyTriggerToken.ts';

// Scheduled task (invoked by the DailyReminderDispatch workflow).
// For each user who enabled email/both reminders: if their local current hour
// matches their chosen reminder hour AND they haven't checked in yet today
// (their local date), send a reminder email. Runs hourly so it covers every
// timezone / chosen hour exactly once per day.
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

    // Build a deep link that lands the user inside the actual app (on Feelings,
    // where they log their mood). Prefer the APP_PUBLIC_URL secret, which holds
    // the app's public web address (e.g. https://your-app.base44.app). Fall back
    // to the platform API URL only when the secret is not yet configured, so the
    // email link goes live automatically once APP_PUBLIC_URL is set.
    const baseUrl =
      secrets.get("APP_PUBLIC_URL") ||
      req.headers.get('Base44-Api-Url') ||
      (() => { try { return new URL(req.url).origin; } catch { return ''; } })();
    const appUrl = `${baseUrl.replace(/\/+$/, '')}/Feelings`;

    // Cache DailyTracker lists per local-date (most users share a date) to avoid
    // re-querying for every profile.
    const trackerCache: Record<string, any[]> = {};
    const getTodaysTrackers = async (localDate: string) => {
      if (!(localDate in trackerCache)) {
        trackerCache[localDate] = await base44.asServiceRole.entities.DailyTracker.filter(
          { date: localDate },
          '-date',
          500,
        );
      }
      return trackerCache[localDate];
    };

    let sentCount = 0;
    for (const p of profiles) {
      try {
        if (!p.user_email) continue;
        if (p.notification_type !== 'email' && p.notification_type !== 'both') continue;

        const offset = p.user_timezone_offset || 0;
        const local = new Date(now.getTime() + offset * 3600 * 1000);
        const localHour = local.getUTCHours();
        const notifHour = p.notification_hour ?? 20;
        if (localHour !== notifHour) continue; // not this user's chosen hour yet

        const localDate = local.toISOString().split('T')[0];
        // A "check-in" today counts as either a DailyTracker dated today OR a
        // MoodEntry created today in this user's local timezone. The reminder's
        // CTA points to /Feelings (which logs MoodEntry), so a mood check-in must
        // count — otherwise users who checked in on Feelings still get the email.
        const todays = await getTodaysTrackers(localDate);
        const trackerCheckedIn = (todays || []).some(
          (t) => t.created_by === p.user_email,
        );
        let moodCheckedIn = false;
        if (!trackerCheckedIn) {
          const since = new Date(now.getTime() - 2 * 24 * 3600 * 1000).toISOString();
          const recentMoods = await base44.asServiceRole.entities.MoodEntry.filter(
            { created_by: p.user_email, created_date: { $gte: since } },
            '-created_date',
            50,
          );
          moodCheckedIn = (recentMoods || []).some((m) => {
            const entryLocal = new Date(new Date(m.created_date).getTime() + offset * 3600 * 1000);
            return entryLocal.toISOString().split('T')[0] === localDate;
          });
        }
        if (trackerCheckedIn || moodCheckedIn) continue;

        const AMP = String.fromCharCode(38); // '&'
        const escapeHtml = (s: any) =>
          String(s ?? '').replace(/[&<>"']/g, (ch) => ({
            '&': AMP + 'amp;', '<': AMP + 'lt;', '>': AMP + 'gt;', '"': AMP + 'quot;', "'": AMP + '#39;',
          })[ch]!);
        const name = escapeHtml(p.username || 'there');
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: p.user_email,
          subject: `MiMynd — you haven't checked in yet today!`,
          body: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#fafafa;border-radius:16px;">
            <div style="text-align:center;margin-bottom:24px;">
              <h1 style="font-size:22px;font-weight:800;color:#1e293b;margin:12px 0 4px;">Hey ${name}!</h1>
              <p style="color:#64748b;font-size:15px;margin:0;">Your daily wellness reminder from MiMynd</p>
            </div>
            <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);border-radius:12px;padding:20px;color:white;margin-bottom:20px;">
              <p style="margin:0;font-size:16px;font-weight:600;">You haven't checked in yet today</p>
              <p style="margin:8px 0 0;font-size:13px;opacity:.85;">Taking just 2 minutes to log your mood can make a real difference to your mental wellness.</p>
            </div>
            <p style="color:#475569;font-size:14px;text-align:center;">Taking just 2 minutes to log your mood can make a real difference to your mental wellness.</p>
            <a href="${appUrl}" style="display:inline-block;margin:18px auto 0;padding:12px 28px;background:linear-gradient(135deg,#7c3aed,#a855f7);color:white;font-weight:700;font-size:15px;border-radius:999px;text-decoration:none;text-align:center;">Check in now</a>
            <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:24px;">You're receiving this because you enabled Wellness Reminders. You can turn them off in your Profile settings.</p>
            </div>`,
          from_name: 'MiMynd',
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