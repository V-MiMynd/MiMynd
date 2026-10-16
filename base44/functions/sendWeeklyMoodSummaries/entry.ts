import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { escapeHtml } from '../../shared/emailText.ts';
import { profileRecipient } from '../../shared/profileRecipient.ts';

// Scheduled task (invoked by the WeeklyMoodSummaryDispatch workflow every Monday).
// For each opted-in user, compiles their past 7 days of moods, daily trackers and
// journals into a clean HTML overview — recovery score, dominant mood, mood mix,
// sleep & pressure, and journal count — and emails it to them. Delivered with the
// built-in SendEmail integration (registered app users only), so no external mail
// provider is required.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Only the platform's scheduled workflow — which calls this function as the
    // workflow's creator, an app admin — or an admin testing by hand may run this
    // mass-email function: it mails every user their private weekly data, so
    // everyone else is refused before anything is read.
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const now = new Date();
    const sinceMs = now.getTime() - 7 * 24 * 3600 * 1000;
    const sinceIso = new Date(sinceMs).toISOString();
    const sinceDate = new Date(sinceMs).toISOString().split('T')[0];

    const profiles = (await base44.asServiceRole.entities.UserProfile.filter({
      notification_consent: true,
    })) || [];

    const scoreMood = (m: string): number =>
      ({ great: 5, good: 4, okay: 3, low: 2, struggling: 1 } as Record<string, number>)[m] ?? 3;
    const moodEmoji = (m: string): string =>
      ({ great: '\uD83D\uDE04', good: '\uD83D\uDE42', okay: '\uD83D\uDE10', low: '\uD83D\uDE41', struggling: '\uD83D\uDE22' } as Record<string, string>)[m] ?? '\uD83D\uDE10';
    // A mood outside the five known values falls through as the raw stored string,
    // so that fallback is escaped before it reaches the email HTML. The known
    // labels are fixed literals.
    const moodLabel = (m: string): string =>
      ({ great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', struggling: 'Struggling' } as Record<string, string>)[m]
      ?? escapeHtml(String(m ?? '').slice(0, 40));
    const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
    // sleep_hours and pressure_score are stored as numbers, but the owner of a
    // row can write any string through the entity API. Read them as numbers, so
    // a value that is not one is dropped instead of being rendered into the
    // email HTML — a number cannot carry markup, so nothing needs escaping.
    const numOrNull = (v: any): number | null => {
      if (v == null || v === '') return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };

    // Delivery and every owned-record lookup are anchored on the account's own
    // address, resolved from the platform record, never on an editable field.
    const recipientCache = new Map<string, string | null>();

    let sentCount = 0;
    for (const p of profiles) {
      try {
        const recipient = await profileRecipient(base44, p, recipientCache);
        if (!recipient) continue;
        if (p.notification_type !== 'email' && p.notification_type !== 'both') continue;

        // Send the weekly digest on the user's local Monday, ~8am hour, so every
        // user receives it at their own timezone instead of a single fixed server
        // time. The workflow runs hourly; only one hourly run matches each user.
        const offset = p.user_timezone_offset || 0;
        const localNow = new Date(now.getTime() + offset * 3600 * 1000);
        if (localNow.getUTCDay() !== 1 || localNow.getUTCHours() !== 8) continue;

        const [moods, trackers, journals, activities] = await Promise.all([
          base44.asServiceRole.entities.MoodEntry.filter(
            { created_by: recipient, created_date: { $gte: sinceIso } },
            '-created_date',
            200,
          ),
          base44.asServiceRole.entities.DailyTracker.filter(
            { created_by: recipient, date: { $gte: sinceDate } },
            '-date',
            200,
          ),
          base44.asServiceRole.entities.JournalEntry.filter(
            { created_by: recipient, created_date: { $gte: sinceIso } },
            '-created_date',
            200,
          ),
          base44.asServiceRole.entities.ActivityLog.filter(
            { created_by: recipient, created_date: { $gte: sinceIso } },
            '-created_date',
            500,
          ),
        ]);

        const moodList = (moods || []) as any[];
        const tList = (trackers || []) as any[];
        const jList = (journals || []) as any[];
        const aList = (activities || []) as any[];

        if (moodList.length === 0 && tList.length === 0 && jList.length === 0 && aList.length === 0) continue;

        // Mood distribution + average + dominant; also map each date to its mood.
        const dist: Record<string, number> = { great: 0, good: 0, okay: 0, low: 0, struggling: 0 };
        let moodScoreSum = 0;
        const moodByDate: Record<string, string> = {};
        for (const m of moodList) {
          const mv = m.mood;
          if (mv in dist) {
            dist[mv]++;
            moodScoreSum += scoreMood(mv);
          }
          if (m.created_date) {
            const k = new Date(m.created_date).toISOString().split('T')[0];
            if (!moodByDate[k]) moodByDate[k] = mv;
          }
        }
        const avgMood = moodList.length ? moodScoreSum / moodList.length : 0;
        // Dominant mood = most frequent, tie-break toward the better mood.
        const order: (keyof typeof dist)[] = ['great', 'good', 'okay', 'low', 'struggling'];
        let dominant: keyof typeof dist = 'okay';
        let domCount = -1;
        for (const k of order) {
          if (dist[k] > domCount) { domCount = dist[k]; dominant = k; }
        }

        // Index trackers by their date for the day-by-day view.
        const trackerByDate: Record<string, any> = {};
        for (const t of tList) if (t.date) trackerByDate[t.date] = t;

        // Recovery score: mood (1-5 -> 0-1) 40% + sleep (h/8) 25% + inverse pressure 35%
        const avgSleep = tList.length ? tList.reduce((s, t) => s + (t.sleep_hours || 0), 0) / tList.length : 0;
        const avgPressure = tList.length ? tList.reduce((s, t) => s + (t.pressure_score || 0), 0) / tList.length : 0;
        const sleepPct = clamp(avgSleep / 8, 0, 1);
        const pressurePct = clamp(1 - (avgPressure - 1) / 9, 0, 1); // 1->1, 10->0
        const recovery = tList.length
          ? Math.round((avgMood / 5) * 0.4 * 100 + sleepPct * 0.25 * 100 + pressurePct * 0.35 * 100)
          : Math.round((avgMood / 5) * 100);

        const status =
          recovery >= 80 ? 'Thriving \uD83C\uDF31' :
          recovery >= 60 ? 'Steady \uD83D\uDC4D' :
          recovery >= 40 ? 'Working on it \uD83D\uDCAA' :
          'Take extra care \uD83E\uDD70';

        // Activity totals from the user's own ActivityLog this week.
        const copingCount = aList.filter(a => a.activity_type === 'coping_tool').length;
        const studyCount = aList.filter(a => a.activity_type === 'study_read').length;
        const checkedInDays = Object.keys(moodByDate).length;
        // Best single mood moment of the week.
        const bestMood = moodList.length
          ? moodList.reduce((best, m) => scoreMood(m.mood) > scoreMood(best.mood) ? m : best, moodList[0])
          : null;
        // Most recent journal preview (title + snippet).
        const lastJournal = jList[0];
        const journalTitle = lastJournal ? escapeHtml((lastJournal.title || '').toString().slice(0, 80)) : '';
        const journalSnippet = lastJournal
          ? escapeHtml((lastJournal.content || '').toString().replace(/\s+/g, ' ').slice(0, 140))
          : '';
        const journalTruncated = lastJournal ? (lastJournal.content || '').length > 140 : false;

        // 7-day timeline (oldest -> newest) showing each day's mood, sleep and pressure.
        const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        const dayRows: string[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(now.getTime() - i * 24 * 3600 * 1000);
          const y = d.getUTCFullYear();
          const mo = d.getUTCMonth() + 1;
          const dd = d.getUTCDate();
          const key = `${y}-${String(mo).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
          const dayName = dayNames[d.getUTCDay()];
          const mv = moodByDate[key];
          const tr = trackerByDate[key];
          const moodCell = mv ? `${moodEmoji(mv)} ${moodLabel(mv)}` : '<span style="color:#cbd5e1">— no check-in</span>';
          const extras: string[] = [];
          const sleepH = numOrNull(tr?.sleep_hours);
          const pressure = numOrNull(tr?.pressure_score);
          if (sleepH) extras.push(`${sleepH}h sleep`);
          if (pressure !== null) extras.push(`pressure ${pressure}/10`);
          const extraCell = extras.length ? extras.join(' &middot; ') : '<span style="color:#cbd5e1">—</span>';
          dayRows.push(`<tr>
            <td style="padding:7px 0;color:#1e293b;font-size:13px;width:110px;font-weight:700">${dayName} ${mo}/${dd}</td>
            <td style="padding:7px 8px;font-size:13px;color:#475569">${moodCell}</td>
            <td style="padding:7px 0;font-size:12px;color:#94a3b8;text-align:right;white-space:nowrap">${extraCell}</td>
          </tr>`);
        }

        // Mood-mix bars
        const maxDist = Math.max(1, ...Object.values(dist));
        const barRow = (key: keyof typeof dist) => {
          const c = dist[key];
          const w = Math.round((c / maxDist) * 100);
          const color =
            key === 'great' ? '#c8d1e6' :
            key === 'good' ? '#b3c0dd' :
            key === 'okay' ? '#9dafd4' :
            key === 'low' ? '#8199c9' : '#6784bd';
          return `<tr>
            <td style="padding:4px 0;color:#475569;font-size:13px;width:90px">${moodEmoji(key)} ${moodLabel(key)}</td>
            <td style="padding:4px 8px;width:60px;color:#94a3b8;font-size:13px">${c}</td>
            <td style="padding:4px 0;width:100%"><div style="background:#e2e8f0;border-radius:999px;height:8px;overflow:hidden"><div style="width:${w}%;height:100%;background:${color};border-radius:999px"></div></div></td>
          </tr>`;
        };

        // Personalized "your week in numbers" sentence built from the user's own data.
        const bits: string[] = [];
        if (checkedInDays > 0) bits.push(`checked in on <strong>${checkedInDays} of 7 days</strong>`);
        if (copingCount > 0) bits.push(`used <strong>${copingCount} coping tool${copingCount > 1 ? 's' : ''}</strong>`);
        if (jList.length > 0) bits.push(`wrote <strong>${jList.length} journal${jList.length > 1 ? 's' : ''}</strong>`);
        if (studyCount > 0) bits.push(`read <strong>${studyCount} stud${studyCount > 1 ? 'ies' : 'y'}</strong>`);
        if (tList.length > 0) bits.push(`averaged <strong>${avgSleep.toFixed(1)}h sleep</strong> and <strong>${avgPressure.toFixed(1)}/10 pressure</strong>`);
        if (p.current_streak && p.current_streak > 0) bits.push(`kept a <strong>${p.current_streak}-day streak</strong> alive`);
        if (bestMood) bits.push(`your best moment was <strong>${moodEmoji(bestMood.mood)} ${moodLabel(bestMood.mood)}</strong>`);
        const insightText = bits.length ? `You ${bits.join(', ')}.` : 'No data logged this week yet \u2014 a new week is a fresh start.';

        const name = escapeHtml(p.username || 'there');
        const body = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f2f0ed;border-radius:16px;">
          <div style="text-align:center;margin-bottom:20px;">
            <h1 style="font-size:22px;font-weight:800;color:#1e293b;margin:12px 0 4px;">Hey ${name}! \uD83C\uDF3C</h1>
            <p style="color:#64748b;font-size:15px;margin:0;">Your MiMynd week at a glance</p>
          </div>

          <div style="background:linear-gradient(135deg,#a9bbdb,#c8d1e6);border-radius:14px;padding:20px;color:#1f3a55;text-align:center;margin-bottom:16px;">
            <p style="margin:0;font-size:13px;opacity:.85;font-weight:600;letter-spacing:.04em">RECOVERY SCORE</p>
            <p style="margin:6px 0 2px;font-size:44px;font-weight:900;line-height:1">${recovery}<span style="font-size:20px;opacity:.7">/100</span></p>
            <p style="margin:0;font-size:15px;font-weight:600">${status}</p>
          </div>

          <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:12px;">
            <p style="margin:0 0 8px;color:#1e293b;font-weight:700;font-size:15px">Mood this week</p>
            <table style="width:100%;border-collapse:collapse">
              ${barRow('great')}${barRow('good')}${barRow('okay')}${barRow('low')}${barRow('struggling')}
            </table>
            <p style="margin:10px 0 0;color:#475569;font-size:13px">${moodEmoji(dominant as string)} Most frequent: <strong>${moodLabel(dominant as string)}</strong>${moodList.length ? ` &middot; ${moodList.length} check-in${moodList.length > 1 ? 's' : ''}` : ''}</p>
          </div>

          <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:12px;">
            <p style="margin:0 0 4px;color:#1e293b;font-weight:700;font-size:15px">Your week, day by day</p>
            <table style="width:100%;border-collapse:collapse">
              ${dayRows.join('')}
            </table>
          </div>

          <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;display:flex;gap:8px;margin-bottom:12px;">
            <div style="flex:1;text-align:center">
              <p style="margin:0;color:#94a3b8;font-size:11px">CHECK-INS</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${moodList.length}</p>
            </div>
            <div style="flex:1;text-align:center;border-left:1px solid #e2e8f0">
              <p style="margin:0;color:#94a3b8;font-size:11px">AVG SLEEP</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${tList.length ? avgSleep.toFixed(1) : '—'}<span style="font-size:11px;color:#94a3b8">h</span></p>
            </div>
            <div style="flex:1;text-align:center;border-left:1px solid #e2e8f0">
              <p style="margin:0;color:#94a3b8;font-size:11px">AVG PRESSURE</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${tList.length ? avgPressure.toFixed(1) : '—'}<span style="font-size:11px;color:#94a3b8">/10</span></p>
            </div>
            <div style="flex:1;text-align:center;border-left:1px solid #e2e8f0">
              <p style="margin:0;color:#94a3b8;font-size:11px">COPING</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${copingCount}</p>
            </div>
            <div style="flex:1;text-align:center;border-left:1px solid #e2e8f0">
              <p style="margin:0;color:#94a3b8;font-size:11px">JOURNALS</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${jList.length}</p>
            </div>
          </div>

          ${journalTitle ? `
          <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:12px;">
            <p style="margin:0 0 4px;color:#94a3b8;font-size:11px;font-weight:600;letter-spacing:.04em">LATEST JOURNAL</p>
            <p style="margin:0 0 4px;color:#1e293b;font-weight:700;font-size:15px">${journalTitle}</p>
            ${journalSnippet ? `<p style="margin:0;color:#64748b;font-size:13px;line-height:1.5">${journalSnippet}${journalTruncated ? '\u2026' : ''}</p>` : ''}
          </div>` : ''}

          <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:12px;">
            <p style="margin:0 0 4px;color:#94a3b8;font-size:11px;font-weight:600;letter-spacing:.04em">YOUR WEEK IN NUMBERS</p>
            <p style="margin:0;color:#475569;font-size:14px;line-height:1.6">${insightText}</p>
          </div>

          <p style="color:#475569;font-size:14px;text-align:center;margin:8px 0 4px">
            ${recovery >= 60 ? 'Beautiful work staying consistent this week \u2014 keep the momentum going!' : 'Every small check-in counts. A new week is a fresh start \u2014 be gentle with yourself.'}
          </p>
          <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:20px;">You're receiving this because you enabled Wellness Reminders. You can turn them off in your Profile settings.</p>
        </div>`;

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: recipient,
          subject: `MiMynd \u2014 your week's mood & recovery summary`,
          body,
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