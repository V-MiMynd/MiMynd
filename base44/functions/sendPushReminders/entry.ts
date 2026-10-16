import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';
import webpush from 'npm:web-push@3.6.7';
import { validatePushSubscription } from '../../shared/pushEndpointGuard.ts';
import { profileRecipient } from '../../shared/profileRecipient.ts';

// Scheduled task (invoked by the DailyReminderDispatch workflow, alongside the
// email sender). For each user who enabled push/both, has a stored Web Push
// subscription, whose local current hour matches their chosen reminder hour,
// and who hasn't checked in yet today (their local date): send a Web Push
// message that the service worker turns into a notification — this reaches the
// user even when the browser/tab is closed.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // Only the platform's scheduled workflow — which calls this function as the
    // workflow's creator, an app admin — or an admin testing by hand may run this
    // mass-push function. Everyone else is refused before the VAPID keys are read.
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const publicKey = secrets.get('VAPID_PUBLIC_KEY');
    const privateKey = secrets.get('VAPID_PRIVATE_KEY');
    if (!publicKey || !privateKey) return Response.json({ error: 'Push not configured' }, { status: 503 });
    webpush.setVapidDetails('https://mimynd.base44.app', publicKey, privateKey);

    const now = new Date();
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({
      notification_consent: true,
    });

    // Cache DailyTracker lists per local-date so we don't re-query for every user.
    const trackerCache = {};
    const getTodaysTrackers = async (localDate) => {
      if (!(localDate in trackerCache)) {
        trackerCache[localDate] = await base44.asServiceRole.entities.DailyTracker.filter(
          { date: localDate },
          '-date',
          500,
        );
      }
      return trackerCache[localDate];
    };

    // A profile only counts once its own account resolves — never off an
    // editable field on the profile.
    const recipientCache = new Map<string, string | null>();

    let sentCount = 0;
    let failedCount = 0;
    for (const p of profiles) {
      try {
        if (!(await profileRecipient(base44, p, recipientCache))) continue;
        if (p.notification_type !== 'push' && p.notification_type !== 'both') continue;
        if (!p.push_subscription) continue;

        const offset = p.user_timezone_offset || 0;
        const local = new Date(now.getTime() + offset * 3600 * 1000);
        const localHour = local.getUTCHours();
        const notifHour = p.notification_hour ?? 20;
        if (localHour !== notifHour) continue;

        const localDate = local.toISOString().split('T')[0];
        const todays = await getTodaysTrackers(localDate);
        const trackerCheckedIn = (todays || []).some((t) => t.created_by_id === p.created_by_id);
        let moodCheckedIn = false;
        if (!trackerCheckedIn) {
          const since = new Date(now.getTime() - 2 * 24 * 3600 * 1000).toISOString();
          const recentMoods = await base44.asServiceRole.entities.MoodEntry.filter(
            { created_by_id: p.created_by_id, created_date: { $gte: since } },
            '-created_date',
            50,
          );
          moodCheckedIn = (recentMoods || []).some((m) => {
            const entryLocal = new Date(new Date(m.created_date).getTime() + offset * 3600 * 1000);
            return entryLocal.toISOString().split('T')[0] === localDate;
          });
        }
        if (trackerCheckedIn || moodCheckedIn) continue;

        let sub;
        try { sub = JSON.parse(p.push_subscription); } catch { continue; }
        // Guard against SSRF: reject endpoints that aren't a known push service.
        if (validatePushSubscription(sub)) continue;

        const payload = JSON.stringify({
          title: "Don't lose your streak! \uD83D\uDC26 MiMynd",
          body: `Hey ${p.username || 'there'}! Quick check-in — how are you feeling today?`,
        });
        try {
          await webpush.sendNotification(sub, payload);
          sentCount++;
        } catch (err) {
          failedCount++;
          // Any 4xx means the push service refused this subscription: 404/410 is
          // one that expired or was cancelled, while 400/401/403 usually means
          // the app's push keys were replaced, which leaves every older
          // subscription unusable. Either way it is dead, so clear it — the
          // device registers a fresh one the next time the app is opened, rather
          // than the reminder being quietly thrown away forever.
          const status = err && err.statusCode;
          if (typeof status === 'number' && status >= 400 && status < 500) {
            await base44.asServiceRole.entities.UserProfile.update(p.id, { push_subscription: '' });
          }
        }
      } catch {
        /* skip this user on error, continue with the rest */
      }
    }

    return Response.json({ sent: sentCount, failed: failedCount });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}