import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Generates personalized sleep-hygiene recommendations from a user's sleep log.
// Only non-identifying sleep metrics are sent to the LLM — never names, emails,
// usernames, IDs, or the user's free-text "notes". The prompt is fixed server-side
// so a client can't supply its own prompt and burn integration credits. Auth
// required; the integration runs under the service role.

const ALLOWED_DISTURBANCES = new Set([
  'Stress/anxiety', 'Screen time', 'Caffeine', 'Noise', 'Uncomfortable bed',
  'Late studying', 'Too much light', 'Temperature', 'Ate late',
]);

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const num = (v, lo, hi, d) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
    };
    const hours = num(body?.sleep_hours, 0, 24, 0);
    const quality = num(body?.sleep_quality, 1, 5, 3);
    const bedtime = String(body?.bedtime || '').substring(0, 5);
    const wakeTime = String(body?.wake_time || '').substring(0, 5);
    const dreams = body?.had_dreams === true ? 'pleasant dreams'
      : body?.had_dreams === false ? 'nightmares' : 'no dreams reported';
    const disturbances = Array.isArray(body?.disturbances)
      ? body.disturbances.filter((d) => ALLOWED_DISTURBANCES.has(String(d))).slice(0, 8)
      : [];
    const avgMood = num(body?.avg_mood, 0, 10, 0);
    const avgStudy = num(body?.avg_study, 0, 24, 0);
    const avgPressure = num(body?.avg_pressure, 0, 10, 0);

    const prompt = `A student logged ${hours} hours of sleep with quality ${quality}/5.
Bedtime: ${bedtime || 'not provided'}, Wake time: ${wakeTime || 'not provided'}.
Disturbances: ${disturbances.length ? disturbances.join(', ') : 'none reported'}.
Dreams: ${dreams}.
Recent 2-week averages: mood ${avgMood || 'unknown'}/10, study hours ${avgStudy || 'unknown'}h/day, pressure ${avgPressure || 'unknown'}/10.

Provide 3-4 personalized, practical sleep hygiene recommendations tailored to these habits. Be warm, concise, and actionable. No generic advice — reference their specific patterns. Plain text only, no markdown or emojis.`;

    const recs = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const text = typeof recs === 'string' ? recs : String(recs ?? '');
    return Response.json({ recommendations: text });
  } catch (error) {
    console.error('generateSleepRecommendations failed:', error);
    return Response.json({ error: 'Could not generate sleep recommendations right now. Please try again later.' }, { status: 500 });
  }
}