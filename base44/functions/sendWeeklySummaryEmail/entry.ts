import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Emails the calling user their own 7-day wellness summary. Auth required.
// Narrow + app-specific: it ignores any client-supplied recipient/body and
// builds everything server-side from the user's own MoodEntry / DailyTracker
// records, so the endpoint can never be used as a generic mailer to burn
// integration credits.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const email = user.email;

    const MOOD_SCORE: Record<string, number> = { great: 5, good: 4, okay: 3, low: 2, struggling: 1 };
    const MOOD_LABEL: Record<number, string> = { 5: 'Great', 4: 'Good', 3: 'Okay', 2: 'Low', 1: 'Struggling' };
    const MOOD_EMOJI: Record<number, string> = { 5: '😄', 4: '🙂', 3: '😐', 2: '😔', 1: '😢' };
    const STRESSOR_LABELS: Record<string, { emoji: string; label: string }> = {
      exams: { emoji: '📝', label: 'Exams' },
      homework: { emoji: '📖', label: 'Homework' },
      social_pressure: { emoji: '👥', label: 'Social Pressure' },
      friendship_conflict: { emoji: '💔', label: 'Friend Drama' },
      family: { emoji: '🏠', label: 'Family' },
      future_anxiety: { emoji: '🎓', label: 'Future / College' },
      self_image: { emoji: '🪞', label: 'Self-Image' },
      extracurriculars: { emoji: '🏅', label: 'Extracurriculars' },
    };
    const ALL_STRESSOR_KEYS = Object.keys(STRESSOR_LABELS);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);
    const sinceMs = sevenDaysAgo.getTime();

    const [moodEntries, trackers] = await Promise.all([
      base44.asServiceRole.entities.MoodEntry.filter({ created_by_id: user.id }, '-created_date', 200),
      base44.asServiceRole.entities.DailyTracker.filter({ created_by_id: user.id }, '-created_date', 200),
    ]);

    const recentMoods = (moodEntries || []).filter((e: any) => e.created_date && new Date(e.created_date).getTime() >= sinceMs);
    const recentTrackers = (trackers || []).filter((t: any) => t.date && new Date(t.date + 'T00:00:00').getTime() >= sinceMs);

    if (recentMoods.length < 2 && recentTrackers.length < 2) {
      return Response.json({ error: 'Not enough data yet — check in a few more times first.' }, { status: 400 });
    }

    const moodScores = recentMoods.map((e: any) => MOOD_SCORE[e.mood]).filter((v: number|undefined) => v !== undefined) as number[];
    const trackerMoodScores = recentTrackers.filter((t: any) => t.mood_score).map((t: any) => Math.round((t.mood_score / 10) * 4) + 1);
    const allScores = [...moodScores, ...trackerMoodScores];
    const avgScore = allScores.length ? allScores.reduce((a, b) => a + b, 0) / allScores.length : null;
    const roundedAvg = avgScore ? Math.round(avgScore) : null;

    const half = Math.floor(allScores.length / 2);
    const firstHalf = allScores.slice(0, half);
    const secondHalf = allScores.slice(half);
    const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
    const trendDiff = (avg(secondHalf) !== null && avg(firstHalf) !== null) ? (avg(secondHalf) as number) - (avg(firstHalf) as number) : null;
    const trendText = trendDiff === null ? 'Not enough data' : trendDiff > 0.3 ? 'Improving' : trendDiff < -0.3 ? 'Needs care' : 'Steady';

    const stressorCounts: Record<string, number> = {};
    recentMoods.forEach((e: any) => {
      (e.activities || []).forEach((a: string) => {
        if (ALL_STRESSOR_KEYS.includes(a)) stressorCounts[a] = (stressorCounts[a] || 0) + 1;
      });
    });
    const topStressors = Object.entries(stressorCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);

    const moodLabel = roundedAvg ? `${MOOD_EMOJI[roundedAvg]} ${MOOD_LABEL[roundedAvg]}` : 'Not enough data';
    const stressorText = topStressors.length > 0
      ? topStressors.map(([k, c]) => `${STRESSOR_LABELS[k].emoji} ${STRESSOR_LABELS[k].label} (${c}×)`).join(', ')
      : 'None logged — great week! 🌟';
    const weekStart = new Date(Date.now() - 7 * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const weekEnd = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const trendColor = trendDiff === null ? '#64748b' : trendDiff > 0.3 ? '#8398c8' : trendDiff < -0.3 ? '#24405c' : '#64748b';

    const body = `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:520px;margin:0 auto;background:#f2f0ed;padding:24px;border-radius:16px;">
  <h1 style="font-size:22px;font-weight:900;color:#24405c;margin:0 0 4px;">🌿 Your 7-Day Wellness Summary</h1>
  <p style="color:#94a3b8;font-size:13px;margin:0 0 20px;">Week of ${weekStart} – ${weekEnd}</p>
  <div style="background:white;border-radius:12px;padding:16px;margin-bottom:12px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
    <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 8px;">Average Mood</p>
    <p style="font-size:28px;margin:0;font-weight:800;color:#1e293b;">${moodLabel}</p>
  </div>
  <div style="display:flex;gap:12px;margin-bottom:12px;">
    <div style="flex:1;background:white;border-radius:12px;padding:16px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
      <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 6px;">Check-ins</p>
      <p style="font-size:26px;font-weight:800;color:#24405c;margin:0;">${recentMoods.length + recentTrackers.length}</p>
    </div>
    <div style="flex:1;background:white;border-radius:12px;padding:16px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
      <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 6px;">Trend</p>
      <p style="font-size:18px;font-weight:800;color:${trendColor};margin:0;">${trendText}</p>
    </div>
  </div>
  <div style="background:white;border-radius:12px;padding:16px;margin-bottom:20px;box-shadow:0 1px 4px rgba(0,0,0,.06)">
    <p style="font-size:12px;color:#94a3b8;text-transform:uppercase;font-weight:700;margin:0 0 8px;">Top Stressors This Week</p>
    <p style="font-size:14px;color:#1e293b;margin:0;">${stressorText}</p>
  </div>
  <p style="font-size:12px;color:#94a3b8;text-align:center;">Sent with 💙 from Mimynd · Keep going, you're doing great!</p>
</div>`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: email,
      subject: 'Your Mimynd 7-Day Summary 🌱',
      body,
      from_name: 'MiMynd',
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('sendWeeklySummaryEmail failed:', error);
    return Response.json({ error: 'Could not send your summary right now. Please try again later.' }, { status: 500 });
  }
}