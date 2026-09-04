// Comforting messages for the companion's "waiting" state (no check-in yet
// today). A builder composes a tailored list of up to 50 lines from themed
// pools, prioritizing ones that match the user's recent journals, daily
// check-ins, and school-mode activity, then padding with general warmth.

const SCHOOL_RE = /exam|test|quiz|study|studying|homework|assignment|deadline|grade|grades|school|class|classes|revision|revise|project|essay|presentation|revision/;
const SOCIAL_RE = /friend|friends|social|lonely|alone|family|\bmom\b|\bmum\b|\bdad\b|sibling|brother|sister|breakup|relationship|crush|bullied|bully|left out|excluded/;
const TIRED_RE = /sleep|tired|exhausted|insomnia|nightmare|awake|restless|nap|drained|no energy|burnt?\s?out/;

const GENERAL = [
  "I'm right here whenever you're ready.",
  "No rush at all. Take your time.",
  "You've got this — one moment at a time.",
  "I'm so glad you came back to check in.",
  "Even a small check-in counts. I'll be here.",
  "You matter, exactly as you are today.",
  "It's okay to not know how you feel yet.",
  "Whatever you're feeling is allowed.",
  "You don't have to have it all figured out.",
  "I believe in you, even on the hard days.",
  "One breath at a time. I'm with you.",
  "You're allowed to go slow today.",
  "There's no wrong way to feel right now.",
  "I'm keeping your seat warm. Take your time.",
  "You're doing more than enough by being here.",
  "Hard days don't erase your progress.",
  "You can rest first; we can check in later.",
  "I'm proud of you for showing up today.",
  "Whatever today holds, you won't face it alone.",
  "It's okay to just breathe for a moment.",
];

const JOURNAL_LOW = [
  "I read what you wrote — you're not alone in this.",
  "Your words matter. So does the heart behind them.",
  "It sounds like a lot has been heavy lately. I'm here.",
  "Thank you for trusting your journal with that.",
  "You don't have to carry all of that by yourself.",
  "What you're feeling is valid — every bit of it.",
];

const JOURNAL_SCHOOL = [
  "School can be a lot. You're allowed to feel stretched.",
  "One assignment at a time — you've handled hard things before.",
  "Grades don't define your worth. Ever.",
  "It's okay to step away from the books and breathe.",
  "You're more than your to-do list today.",
  "Progress, not perfection — even in school.",
];

const JOURNAL_SOCIAL = [
  "Relationships are tricky. You're not alone in that.",
  "It's okay to take space when you need it.",
  "You deserve people who treat you gently.",
  "Even when it feels lonely, I'm right here.",
  "You don't have to pretend around me.",
];

const JOURNAL_TIRED = [
  "Rest first. The work will wait.",
  "Being tired isn't a failure — it's a signal.",
  "You're allowed to do less today.",
  "Your body is asking for gentleness. Let's listen.",
  "A little rest can change everything.",
];

const CHECKIN_HIGH_PRESSURE = [
  "You've been under a lot of pressure. Let's ease up.",
  "You don't have to push so hard today.",
  "Pressure comes and goes. You get to rest now.",
  "It's okay to lower the bar for today.",
  "You're carrying a lot. I see that.",
];

const CHECKIN_LOW_MOOD = [
  "Lately has been rough. I'm not going anywhere.",
  "Low days still count. You still count.",
  "You don't have to feel okay right now.",
  "I'm here for the heavy days too.",
  "Be extra gentle with yourself today.",
];

const CHECKIN_LOW_SLEEP = [
  "Sleep has been thin lately. Rest is allowed.",
  "A tired body needs kindness, not pressure.",
  "Maybe today is for going slow and resting.",
  "You can nap guilt-free. I'll watch over things.",
];

const CHECKIN_DEADLINES = [
  "Deadlines feel huge — we'll take them one at a time.",
  "You can only do one thing at a time. That's enough.",
  "A deadline is a date, not a measure of your worth.",
  "Break it small. I'll cheer every step.",
];

const SCHOOL_ACTIVE = [
  "Studying takes guts. You're showing up.",
  "Tiny study sessions still move you forward.",
  "Your effort counts, even when it's imperfect.",
  "Learning is brave. Keep going at your pace.",
  "Focus comes easier after a real break.",
  "You're building something, even when it's slow.",
];

const SCHOOL_BREAK = [
  "Five minutes of rest won't ruin your progress.",
  "Breaks are part of studying, not the opposite of it.",
  "Step away for a sec. I'll be here.",
  "Rest now, focus later. It works.",
  "Even a quick stretch can reset your head.",
];

export function buildWaitingLines({ journals = [], trackers = [], schoolActive = false } = {}) {
  const picks = [];
  const add = (arr) => arr.forEach((l) => { if (l && !picks.includes(l)) picks.push(l); });

  // Journal-aware: scan recent entries for moods + topic keywords.
  const recentJ = (journals || []).slice(0, 10);
  const jText = recentJ.map((j) => `${j.title || ''} ${j.content || ''}`.toLowerCase()).join(' ');
  const jMoods = recentJ.map((j) => j.mood).filter(Boolean);
  if (jMoods.some((m) => m === 'low' || m === 'struggling')) add(JOURNAL_LOW);
  if (SCHOOL_RE.test(jText)) add(JOURNAL_SCHOOL);
  if (SOCIAL_RE.test(jText)) add(JOURNAL_SOCIAL);
  if (TIRED_RE.test(jText)) add(JOURNAL_TIRED);

  // Check-in-aware: recent daily trackers.
  const recentT = (trackers || []).slice(0, 5);
  if (recentT.some((t) => (t.pressure_score || 0) >= 7)) add(CHECKIN_HIGH_PRESSURE);
  if (recentT.some((t) => (t.mood_score || 0) > 0 && t.mood_score <= 4)) add(CHECKIN_LOW_MOOD);
  if (recentT.some((t) => (t.sleep_hours ?? 99) < 6)) add(CHECKIN_LOW_SLEEP);
  if (recentT.some((t) => (t.deadlines || []).length > 0)) add(CHECKIN_DEADLINES);

  // School mode: activity logs flagged it, or trackers show study, or journals mention school.
  if (schoolActive || recentT.some((t) => (t.study_hours || 0) > 0) || SCHOOL_RE.test(jText)) {
    add(SCHOOL_ACTIVE);
    add(SCHOOL_BREAK);
  }

  // Pad with general warmth so the companion always has plenty to say.
  add(GENERAL);

  return picks.slice(0, 50);
}