import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';
import webpush from 'npm:web-push@3.6.7';
import { validatePushSubscription } from '../../shared/pushEndpointGuard.ts';
import { templateText } from '../../shared/emailText.ts';
import { profileRecipient } from '../../shared/profileRecipient.ts';

// Monthly nudge (invoked by the SchoolCheckReminderDispatch workflow): "take a look
// at your school calendar, then set School Mode to match". Schools shuffle their
// weeks around, and the app holds no copy of anyone's calendar, so the reminder
// points the user at their own calendar instead of guessing at dates.
//
// Who gets it: users who turned reminders on and named a school district (that name
// is why the nudge can say which calendar to look at). Users without a district are
// asked for one by the card on Home rather than being emailed about it. Nobody is
// nudged more than about once a month: school_check_date records both the last nudge
// and the last time the user confirmed their week was unchanged, so the card on Home
// and this reminder share one clock.
const NUDGE_GAP_DAYS = 28; // keep in step with SCHOOL_CHECK_NUDGE_DAYS in src/lib/schoolWeek.js
const MAX_PER_RUN = 200;

function daysSince(dateStr) {
  if (!dateStr) return Infinity;
  const t = new Date(`${dateStr}T00:00:00Z`).getTime();
  if (Number.isNaN(t)) return Infinity;
  return (Date.now() - t) / 86400000;
}

// The younger path has no school tools, so it is never nudged about them.
function isYounger(profile) {
  const year = Number(profile.age_declared_year);
  if (Number.isInteger(year) && year > 1900) return new Date().getFullYear() - year < 13;
  return profile.age_range === 'under-13';
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // Only the platform's scheduled workflow — which calls this function as the
    // workflow's creator, an app admin — or an admin testing by hand may run this
    // mass-send function. Everyone else is refused before anything is read.
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const publicKey = secrets.get('VAPID_PUBLIC_KEY');
    const privateKey = secrets.get('VAPID_PRIVATE_KEY');
    const pushReady = Boolean(publicKey && privateKey);
    if (pushReady) webpush.setVapidDetails('https://mimynd.base44.app', publicKey, privateKey);

    const profiles = await base44.asServiceRole.entities.UserProfile.filter(
      { notification_consent: true },
      '-created_date',
      500,
    );

    // Deliver to the account's own address, resolved from the platform record.
    const recipientCache = new Map<string, string | null>();

    let pushed = 0;
    let emailed = 0;
    let processed = 0;

    for (const p of profiles) {
      try {
        if (processed >= MAX_PER_RUN) break;
        const recipient = await profileRecipient(base44, p, recipientCache);
        if (!p.school_district) continue;
        if (isYounger(p)) continue;
        if (daysSince(p.school_check_date) < NUDGE_GAP_DAYS) continue;
        processed++;

        const offset = p.user_timezone_offset || 0;
        const localDate = new Date(Date.now() + offset * 3600 * 1000).toISOString().split('T')[0];
        const school = p.school_district.trim();
        let delivered = false;

        if ((p.notification_type === 'push' || p.notification_type === 'both') && pushReady && p.push_subscription) {
          let sub = null;
          try { sub = JSON.parse(p.push_subscription); } catch { sub = null; }
          // Guard against SSRF: only send to a known push service.
          if (sub && validatePushSubscription(sub)) {
            const payload = JSON.stringify({
              title: 'Has your school week changed? 📅 MiMynd',
              body: `Take a look at ${school}'s calendar, then set School Mode to match.`,
            });
            try {
              await webpush.sendNotification(sub, payload);
              pushed++;
              delivered = true;
            } catch (err) {
              // Any 4xx means the push service refused this subscription, so it is
              // dead: clear it and the device registers a fresh one next time the
              // app is opened, rather than the reminder being thrown away forever.
              const status = err && err.statusCode;
              if (typeof status === 'number' && status >= 400 && status < 500) {
                await base44.asServiceRole.entities.UserProfile.update(p.id, { push_subscription: '' });
              }
            }
          }
        }

        if (p.notification_type !== 'push' && recipient) {
          try {
            await base44.asServiceRole.integrations.Core.SendEmail({
              to: recipient,
              template_name: 'SchoolCheckReminder',
              variables: {
                first_name: templateText(p.username || 'there'),
                district_label: templateText(school),
              },
              from_name: 'MiMynd',
            });
            emailed++;
            delivered = true;
          } catch {
            /* leave them due: the next run tries again */
          }
        }

        // Only a nudge that actually reached someone counts as done, so a failed
        // send is retried next week instead of waiting a month.
        if (delivered) {
          await base44.asServiceRole.entities.UserProfile.update(p.id, { school_check_date: localDate });
        }
      } catch {
        /* skip this user on error, continue with the rest */
      }
    }

    return Response.json({ pushed, emailed, processed });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}