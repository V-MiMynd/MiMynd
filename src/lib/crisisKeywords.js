// High-stress / crisis keyword detection for journal + tracker content.
// Pure keyword analysis (no AI) — surfaces crisis resources immediately when
// a user's writing contains terms like depression, anxiety, or self-harm.
export const CRISIS_RE = /suicid|kill myself|end my life|want to die|self[- ]?harm|hurt myself|cutting myself|overdose|better off dead|no reason to live|give up on life|end it all|depress|anxiety|panic attack|can't go on|hopeless|worthless/i;

export function detectCrisis(text = '') {
  return CRISIS_RE.test(String(text || '').toLowerCase());
}