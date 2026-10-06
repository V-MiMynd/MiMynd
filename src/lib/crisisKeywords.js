// High-stress / crisis keyword detection for journal + tracker content.
// Pure keyword analysis (no AI) — surfaces crisis resources immediately when
// a user's writing contains terms like depression, anxiety, or self-harm.
export const CRISIS_RE = /suicid|kill myself|end my life|want to die|self[- ]?harm|hurt myself|cutting myself|overdose|better off dead|no reason to live|give up on life|end it all|depress|anxiety|panic attack|can't go on|hopeless|worthless/i;

export function detectCrisis(text = '') {
  return CRISIS_RE.test(String(text || '').toLowerCase());
}

// ── Severe signals: loneliness, self-harm, suicide ──────────────────────────
// A tighter, more serious set than CRISIS_RE (which also catches everyday
// depression / anxiety / panic). When one of these appears in a recent journal
// entry, the big "reach out now" banner is shown on the home page.
export const SEVERE_RE = /suicid|kill myself|killing myself|end my life|end it all|want to die|wanna die|don'?t want to live|don'?t want to be here|better off dead|no reason to live|life isn'?t worth|self[- ]?harm|selfharm|hurt myself|hurting myself|cutting myself|cut myself|overdos|starving myself|nobody cares|no one cares|nobody loves me|no one loves me|completely alone|so alone|so lonely|feel lonely|feeling lonely|i'?m lonely|have no one|don'?t have anyone|can'?t go on|can'?t do this anymore|give up on life/i;

export function detectSevere(text = '') {
  return SEVERE_RE.test(String(text || '').toLowerCase());
}

// ── Extreme signals: a stated plan / imminent intent ────────────────────────
// Escalates past the on-screen banner: the user's emergency contacts are
// alerted so they can check in on them.
export const PLAN_RE = /plan to (kill myself|end (my life|it))|i have a plan|have a plan to (kill|end)|going to (kill myself|end my life|do it)|gonna (kill myself|end it)|kill myself (tonight|today|now)|end my life (tonight|today|now)|tonight is the night|suicide note|wrote a note|goodbye (letter|note)|said my goodbyes|have (the )?(pills|gun|rope|knife)|took (all )?(the )?pills|overdos(e|ing) (tonight|today)|noose|ready to die|this is (my )?(last|final) (message|note|goodbye)/i;

export function detectPlan(text = '') {
  return PLAN_RE.test(String(text || '').toLowerCase());
}