import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
// Triggered by the LowMoodCopingSuggestion workflow whenever a user logs a
// struggling/low MoodEntry. Looks up that user's top-rated CopingToolRating and
// emails them a gentle nudge to try that specific tool again.

const TOOL_TITLES: Record<string, string> = {
  '4-7-8-breathing': '4-7-8 Breathing',
  'box-breathing': 'Box Breathing',
  'bhf-breathing': 'Deep Belly Breathing',
  'tipp-skills': 'TIPP Skills (Temperature Reset)',
  'tipp-dbt': 'DBT TIPP Technique',
  'name-it-tame-it': 'Name It to Tame It',
  'movement-boost': 'Movement Medicine',
  'safe-place-imagery': 'Safe Place Visualization',
  'self-compassion-break': 'Self-Compassion Break',
  'micro-connections': 'Three Micro-Connections Challenge',
  'worst-best-likely': 'Worst-Best-Most Likely',
  'progressive-relaxation': 'Progressive Muscle Relaxation',
  '5-4-3-2-1-grounding': '5-4-3-2-1 Grounding',
  'cognitive-reframing': 'Cognitive Reframing',
  'sleep-hygiene': 'Sleep Hygiene',
  'behavioral-activation': 'Behavioral Activation',
  'journaling': 'Journaling for Mental Health',
  'meditation-mindfulness': '5-Minute Meditation',
  'get-outside': 'Get Outside – Nature Reset',
  'gratitude-journaling': 'Gratitude Journaling',
  'positive-affirmations': 'Positive Affirmations',
  'aromatherapy': 'Aromatherapy Calm',
  'volunteering-mood': 'Help Someone Today',
  'peer-listening': 'Be a Good Listener',
  'ask-for-help': 'Ask For Help (Yes, Really)',
  'express-appreciation': 'Express Appreciation',
  'group-activity': 'Do Something Together',
  'conflict-resolution': 'Repair a Relationship',
  'digital-connection': 'Meaningful Digital Check-In',
  'laughter-therapy': 'Laughter Therapy',
  'digital-detox': 'Tech Detox Break',
  'eft-tapping': 'EFT Tapping',
  'body-scan': 'Body Scan Meditation',
  'pomodoro': 'Pomodoro Work Breaks',
  'creative-expression': 'Creative Expression',
  'worry-time': 'Scheduled Worry Time',
  'walking-meditation': 'Walking Meditation',
  'cold-shower': 'Cold Shower Protocol',
  'power-posing': 'Power Posing',
  'strengths-reflection': 'Strengths Reflection',
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Only the platform's LowMoodCopingSuggestion workflow — which calls this as
    // the workflow's creator, an app admin — or an admin testing by hand may run
    // this: it reaches asServiceRole, so everyone else is refused before a single
    // record is read.
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    let body: any = {};
    try { body = await req.json(); } catch { /* no JSON body */ }

    const entryId = body?.mood_entry_id;
    if (!entryId) return Response.json({ error: 'missing mood_entry_id' }, { status: 400 });

    const entry: any = await base44.asServiceRole.entities.MoodEntry.get(entryId);
    const userEmail = entry?.created_by;
    if (!userEmail) return Response.json({ skipped: true, reason: 'no email' });

    // Find this user's top-rated coping tool (highest rating, then most-used).
    // Scope the query to this user only — asServiceRole bypasses RLS, so an
    // unscoped list would pull every other user's ratings into this function.
    const ratings: any[] = await base44.asServiceRole.entities.CopingToolRating.filter(
      { created_by: userEmail },
      '-rating',
      500,
    );
    const top = ratings
      .filter((r) => (r.rating || 0) >= 1)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.tried_count || 0) - (a.tried_count || 0))[0];
    if (!top) return Response.json({ skipped: true, reason: 'no rated tools' });

    // Never render the user-controlled tool_id directly in HTML. Only known,
    // trusted titles from the whitelist are used; anything unknown falls back to
    // a safe generic label (no injection surface).
    const toolId = String(top.tool_id || '');
    const toolName = TOOL_TITLES[toolId] || 'a coping tool';
    const name = 'there';

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: userEmail,
      subject: `MiMynd — a tool that's helped you before`,
      body: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#f2f0ed;border-radius:16px;">
        <div style="text-align:center;margin-bottom:24px;">
          <h1 style="font-size:22px;font-weight:800;color:#1e293b;margin:12px 0 4px;">Hey ${name},</h1>
          <p style="color:#64748b;font-size:15px;margin:0;">You logged a tough mood today — and that's okay.</p>
        </div>
        <div style="background:linear-gradient(135deg,#a9bbdb,#c8d1e6);border-radius:12px;padding:20px;color:#1f3a55;margin-bottom:20px;">
          <p style="margin:0;font-size:16px;font-weight:600;">Try ${toolName} again</p>
          <p style="margin:8px 0 0;font-size:13px;opacity:.85;">You've rated this tool highly in the past, so it might be just what you need right now. Even a couple of minutes can shift how you feel.</p>
        </div>
        <p style="color:#475569;font-size:14px;text-align:center;">Open MiMynd → Coping Tools to give it a go.</p>
        <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:24px;">You're receiving this because you logged a low mood. If you're in crisis, please call or text 988 (US) anytime.</p>
      </div>`,
      from_name: 'MiMynd',
    });

    return Response.json({ sent: true, tool: top.tool_id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});