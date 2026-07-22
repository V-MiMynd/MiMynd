import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Scheduled task (invoked by the DailyReminderDispatch workflow).
// For each user who enabled email/both reminders: if their local current hour
// matches their chosen reminder hour AND they haven't checked in yet today
// (their local date), send a reminder email. Runs hourly so it covers every
// timezone / chosen hour exactly once per day.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Allow the scheduled workflow (no user session) and admins; block everyone
    // else from triggering mass emails directly.
    let forbidden = false;
    try {
      const authed = await base44.auth.isAuthenticated();
      if (authed) {
        const u = await base44.auth.me();
        if (u && u.role !== 'admin') forbidden = true;
      }
    } catch {
      /* no user context — scheduled run */
    }
    if (forbidden) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const now = new Date();
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({
      notification_consent: true,
    });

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
        const todays = await getTodaysTrackers(localDate);
        const alreadyCheckedIn = (todays || []).some(
          (t) => t.created_by === p.user_email,
        );
        if (alreadyCheckedIn) continue;

        const name = p.username || 'there';
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: p.user_email,
          subject: `FlockMind — you haven't checked in yet today!`,
          body: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#fafafa;border-radius:16px;">
            <div style="text-align:center;margin-bottom:24px;">
              <h1 style="font-size:22px;font-weight:800;color:#1e293b;margin:12px 0 4px;">Hey ${name}!</h1>
              <p style="color:#64748b;font-size:15px;margin:0;">Your daily wellness reminder from FlockMind</p>
            </div>
            <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);border-radius:12px;padding:20px;color:white;margin-bottom:20px;">
              <p style="margin:0;font-size:16px;font-weight:600;">You haven't checked in yet today</p>
              <p style="margin:8px 0 0;font-size:13px;opacity:.85;">Taking just 2 minutes to log your mood can make a real difference to your mental wellness.</p>
            </div>
            <p style="color:#475569;font-size:14px;text-align:center;">Open FlockMind now to log your mood, sleep, and how you're coping.</p>
            <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:24px;">You're receiving this because you enabled Wellness Reminders. You can turn them off in your Profile settings.</p>
          </div>`,
          from_name: 'FlockMind',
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