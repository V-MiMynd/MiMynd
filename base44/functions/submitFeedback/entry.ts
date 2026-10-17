import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { templateText } from '../../shared/emailText.ts';

// Feedback & Impact: takes one questionnaire submission from the signed-in user,
// stores the answers with nothing on the record that points back to a person,
// emails the app owner that it arrived, and remembers on the person's OWN
// profile only that they shared (a count and a date). That count is what labels
// the next submission a follow-up and lets the app stay quiet in between — it is
// never written onto the feedback record itself.

const OWNER_EMAIL = 'admin.mimynd@gmail.com';
const FORM_VERSION = 'feedback-impact-v1';

// Answer keys are stored, labels are what the owner reads in the email.
const HELPFULNESS = {
  yes_a_lot: 'Yes, a lot!',
  yes_a_little: 'Yes, a little.',
  not_sure: "I'm not sure yet.",
  not_really: 'Not really.',
  not_at_all: 'Not at all.',
};

const PATTERNS = {
  yes_definitely: 'Yes, definitely.',
  a_few_things: "I've noticed a few things.",
  not_yet: 'Not yet.',
  not_sure: "I'm not sure.",
  rather_not_say: "I'd rather not answer.",
};

const FEATURES = [
  'mood_tracking',
  'sleep_tracking',
  'pressure_tracking',
  'journaling',
  'coping_tools',
  'burnout_analysis',
  'recovery_score',
  'other',
  'nothing_yet',
];

const FEATURE_LABELS = {
  mood_tracking: 'Mood tracking',
  sleep_tracking: 'Sleep tracking',
  pressure_tracking: 'Academic pressure tracking',
  journaling: 'Journaling',
  coping_tools: 'Coping tools',
  burnout_analysis: 'Burnout Analysis',
  recovery_score: 'Recovery Score',
  other: 'Other',
  nothing_yet: "I haven't found a useful feature yet",
};

const IMPACTS = [
  'emotions_better',
  'habit_patterns',
  'stress_awareness',
  'reflect_routines',
  'coping_explored',
  'other_way',
  'no_benefit_yet',
  'too_early',
  'rather_not_say',
];

const IMPACT_LABELS = {
  emotions_better: 'I understand my emotions better.',
  habit_patterns: 'I recognize patterns in my habits.',
  stress_awareness: "I'm more aware of my stress.",
  reflect_routines: 'I reflect on my routines more often.',
  coping_explored: "I've explored coping strategies.",
  other_way: 'It has helped me in another way.',
  no_benefit_yet: "I haven't noticed a benefit yet.",
  too_early: "It's too early to tell.",
  rather_not_say: "I'd rather not answer.",
};

// Free text is cut to a length the owner can actually read, and any answer that
// isn't on its list is dropped rather than stored.
const TEXT_LIMITS = { feature_notes: 2000, pattern_notes: 2000, impact_example: 1500, suggestions: 2000 };

function pickOne(value, allowed) {
  return typeof value === 'string' && allowed[value] ? value : '';
}

function pickMany(value, allowed) {
  if (!Array.isArray(value)) return [];
  const seen = [];
  for (const item of value) {
    if (typeof item === 'string' && allowed.includes(item) && !seen.includes(item)) seen.push(item);
    if (seen.length >= allowed.length) break;
  }
  return seen;
}

function pickText(value, max) {
  if (typeof value !== 'string') return '';
  const cleaned = value.replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, max);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    let input: any = {};
    try { input = await req.json(); } catch { input = {}; }

    const answers = {
      helpfulness: pickOne(input?.helpfulness, HELPFULNESS),
      useful_features: pickMany(input?.useful_features, FEATURES),
      feature_notes: pickText(input?.feature_notes, TEXT_LIMITS.feature_notes),
      pattern_awareness: pickOne(input?.pattern_awareness, PATTERNS),
      pattern_notes: pickText(input?.pattern_notes, TEXT_LIMITS.pattern_notes),
      everyday_impact: pickMany(input?.everyday_impact, IMPACTS),
      impact_example: pickText(input?.impact_example, TEXT_LIMITS.impact_example),
      suggestions: pickText(input?.suggestions, TEXT_LIMITS.suggestions),
    };

    // Every question is optional, but a blank form is nothing to send.
    const answered =
      answers.helpfulness || answers.pattern_awareness || answers.useful_features.length ||
      answers.everyday_impact.length || answers.feature_notes || answers.pattern_notes ||
      answers.impact_example || answers.suggestions;
    if (!answered) {
      return Response.json({ error: 'Add at least one answer before sending.' }, { status: 400 });
    }

    // The person's own profile, read with the user-scoped client so it can only
    // ever be their own. It holds their sharing history, not their answers.
    let profile: any = null;
    try {
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      profile = profiles[0] || null;
    } catch {
      profile = null;
    }

    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
    // One submission a day: enough to say what changed, not enough to flood the
    // owner's inbox or turn the form into something to press repeatedly.
    if (profile?.last_feedback_date === today) {
      return Response.json({ error: 'You already shared feedback today. Thank you — you can add more any time tomorrow.' }, { status: 429 });
    }

    const priorCount = Number.isInteger(profile?.feedback_count) ? profile.feedback_count : 0;
    const submissionNumber = priorCount + 1;
    const stage = priorCount > 0 ? 'follow_up' : 'initial';
    const ageBand = profile?.age_range || 'not shared';

    const record = {
      ...answers,
      stage,
      submission_number: submissionNumber,
      age_band: ageBand,
      form_version: FORM_VERSION,
    };

    // Written with the service role on purpose: the record then holds no link to
    // the account that sent it, and no app user can read anyone's feedback —
    // the entity allows admins only. No name, email or user id goes in.
    await base44.asServiceRole.entities.FeedbackResponse.create(record);

    // From here on the feedback is already safe in the database, so a failure to
    // note the date or to email the owner must not lose it or fail the person.
    if (profile?.id) {
      try {
        await base44.entities.UserProfile.update(profile.id, {
          feedback_count: submissionNumber,
          last_feedback_date: today,
        });
      } catch (error) {
        console.error('feedback: could not record the sharing date', error?.message);
      }
    }

    const line = (value, fallback = 'Not answered') => templateText(value || fallback);
    const list = (keys, labels) => keys.length ? templateText(keys.map((k) => labels[k] || k).join(', ')) : 'Not answered';

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: OWNER_EMAIL,
        template_name: 'FeedbackResponse',
        variables: {
          stage_label: stage === 'initial' ? 'First feedback' : `Follow-up feedback (#${submissionNumber})`,
          submission_number: String(submissionNumber),
          age_band: templateText(ageBand === 'not shared' ? 'Not shared' : ageBand),
          response_date: templateText(new Date().toISOString().slice(0, 10)),
          helpfulness: line(HELPFULNESS[answers.helpfulness]),
          features: list(answers.useful_features, FEATURE_LABELS),
          feature_notes: line(answers.feature_notes),
          pattern_awareness: line(PATTERNS[answers.pattern_awareness]),
          pattern_notes: line(answers.pattern_notes),
          everyday_impact: list(answers.everyday_impact, IMPACT_LABELS),
          impact_example: line(answers.impact_example),
          suggestions: line(answers.suggestions),
        },
      });
    } catch (error) {
      console.error('feedback: could not email the owner', error?.message);
    }

    return Response.json({ ok: true, stage, submission_number: submissionNumber });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}