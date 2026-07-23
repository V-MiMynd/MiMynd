import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { verifyWorkflowTrigger } from '../../shared/verifyTriggerToken.ts';

// Scheduled task (invoked by the WeeklyMoodSummaryDispatch workflow every Monday).
// For each opted-in user, compiles their past 7 days of moods, daily trackers and
// journals into a clean HTML overview — recovery score, dominant mood, mood mix,
// sleep & pressure, and journal count — and emails it to them. Delivered with the
// built-in SendEmail integration (registered app users only), so no external mail
// provider is required.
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
    const moodLabel = (m: string): string =>
      ({ great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', struggling: 'Struggling' } as Record<string, string>)[m] ?? m;
    const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

    // Escape user-controlled strings before interpolating into HTML email bodies.
    const escapeHtml = (s: any) =>
      String(s ?? '').replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
      })[ch]!);

    let sentCount = 0;
    for (const p of profiles) {
      try {
        if (!p.user_email) continue;
        if (p.notification_type !== 'email' && p.notification_type !== 'both') continue;

        const [moods, trackers, journals] = await Promise.all([
          base44.asServiceRole.entities.MoodEntry.filter(
            { created_by: p.user_email, created_date: { $gte: sinceIso } },
            '-created_date',
            200,
          ),
          base44.asServiceRole.entities.DailyTracker.filter(
            { created_by: p.user_email, date: { $gte: sinceDate } },
            '-date',
            200,
          ),
          base44.asServiceRole.entities.JournalEntry.filter(
            { created_by: p.user_email, created_date: { $gte: sinceIso } },
            '-created_date',
            200,
          ),
        ]);

        const moodList = (moods || []) as any[];
        const tList = (trackers || []) as any[];
        const jList = (journals || []) as any[];

        if (moodList.length === 0 && tList.length === 0 && jList.length === 0) continue;

        // Mood distribution + average + dominant
        const dist: Record<string, number> = { great: 0, good: 0, okay: 0, low: 0, struggling: 0 };
        let moodScoreSum = 0;
        for (const m of moodList) {
          const mv = m.mood;
          if (mv in dist) dist[mv]++;
          moodScoreSum += scoreMood(mv);
        }
        const avgMood = moodList.length ? moodScoreSum / moodList.length : 0;
        // Dominant mood = most frequent, tie-break toward the better mood.
        const order: (keyof typeof dist)[] = ['great', 'good', 'okay', 'low', 'struggling'];
        let dominant: keyof typeof dist = 'okay';
        let domCount = -1;
        for (const k of order) {
          if (dist[k] > domCount) { domCount = dist[k]; dominant = k; }
        }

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

        // Mood-mix bars
        const maxDist = Math.max(1, ...Object.values(dist));
        const barRow = (key: keyof typeof dist) => {
          const c = dist[key];
          const w = Math.round((c / maxDist) * 100);
          const color =
            key === 'great' ? '#16a34a' :
            key === 'good' ? '#65a30d' :
            key === 'okay' ? '#eab308' :
            key === 'low' ? '#f97316' : '#dc2626';
          return `<tr>
            <td style="padding:4px 0;color:#475569;font-size:13px;width:90px">${moodEmoji(key)} ${moodLabel(key)}</td>
            <td style="padding:4px 8px;width:60px;color:#94a3b8;font-size:13px">${c}</td>
            <td style="padding:4px 0;width:100%"><div style="background:#e2e8f0;border-radius:999px;height:8px;overflow:hidden"><div style="width:${w}%;height:100%;background:${color};border-radius:999px"></div></div></td>
          </tr>`;
        };

        const name = escapeHtml(p.username || 'there');
        const body = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#fafafa;border-radius:16px;">
          <div style="text-align:center;margin-bottom:20px;">
            <h1 style="font-size:22px;font-weight:800;color:#1e293b;margin:12px 0 4px;">Hey ${name}! \uD83C\uDF3C</h1>
            <p style="color:#64748b;font-size:15px;margin:0;">Your FlockMind week at a glance</p>
          </div>

          <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);border-radius:14px;padding:20px;color:white;text-align:center;margin-bottom:16px;">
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

          <div style="background:white;border:1px solid #e2e8f0;border-radius:14px;padding:16px;display:flex;gap:12px;margin-bottom:12px;">
            <div style="flex:1;text-align:center">
              <p style="margin:0;color:#94a3b8;font-size:12px">AVG SLEEP</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${tList.length ? avgSleep.toFixed(1) : '—'}<span style="font-size:12px;color:#94a3b8">h</span></p>
            </div>
            <div style="flex:1;text-align:center;border-left:1px solid #e2e8f0">
              <p style="margin:0;color:#94a3b8;font-size:12px">AVG PRESSURE</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${tList.length ? avgPressure.toFixed(1) : '—'}<span style="font-size:12px;color:#94a3b8">/10</span></p>
            </div>
            <div style="flex:1;text-align:center;border-left:1px solid #e2e8f0">
              <p style="margin:0;color:#94a3b8;font-size:12px">JOURNALS</p>
              <p style="margin:2px 0 0;color:#1e293b;font-size:20px;font-weight:800">${jList.length}</p>
            </div>
          </div>

          <p style="color:#475569;font-size:14px;text-align:center;margin:8px 0 4px">
            ${recovery >= 60 ? 'Beautiful work staying consistent this week \u2014 keep the momentum going!' : 'Every small check-in counts. A new week is a fresh start \u2014 be gentle with yourself.'}
          </p>
          <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:20px;">You're receiving this because you enabled Wellness Reminders. You can turn them off in your Profile settings.</p>
        </div>`;

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: p.user_email,
          subject: `FlockMind \u2014 your week's mood & recovery summary`,
          body,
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