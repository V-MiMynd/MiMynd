// Per-biome animal companion config. Each biome has one signature animal pet.
// The pet stays the same animal across moods — what changes is its animation,
// its status badge, and the message it speaks, so it feels alive without
// jarring identity swaps.
export const BIOME_PETS = {
  default:   { name: 'Sky',    emoji: '🐦' },
  forest:    { name: 'Sage',    emoji: '🦌' },
  ocean:     { name: 'Marlo',   emoji: '🐙' },
  lavender:  { name: 'Lumi',    emoji: '🦋' },
  sunrise:   { name: 'Pip',     emoji: '🐤' },
  midnight:  { name: 'Nox',     emoji: '🦉' },
  cherry:    { name: 'Mochi',   emoji: '🐰' },
  mint:      { name: 'Pixel',   emoji: '🐱' },
  desert:    { name: 'Dune',    emoji: '🦎' },
  arctic:    { name: 'Frost',   emoji: '🐧' },
  sakura:    { name: 'Kitsu',   emoji: '🦊' },
  jungle:    { name: 'Rico',   emoji: '🦜' },
  aurora:    { name: 'Lupa',    emoji: '🐺' },
  rose_gold: { name: 'Pearl',  emoji: '🦢' },
  storm:     { name: 'Splash', emoji: '🦆' },
  autumn:    { name: 'Maple',   emoji: '🦔' },
  neon:      { name: 'Volt',    emoji: '🐉' },
  glacier:   { name: 'Blue',   emoji: '🐋' },
};

export function getBiomePet(themeKey) {
  return BIOME_PETS[themeKey] || BIOME_PETS.default;
}

const MOOD_SCORE = { great: 5, good: 4, okay: 3, low: 2, struggling: 1 };

// Decide the pet's current state from the user's recent mood + check-in.
// - No check-in today → 'waiting' (pet is looking for them)
// - Recent moods avg >= 4 → 'playful'
// - avg >= 3 → 'calm'
// - below 3 → 'sleepy' (a comforting, low-pressure presence)
export function getPetState(moodEntries = [], todayTracker) {
  if (!todayTracker) return 'waiting';
  if (!moodEntries || moodEntries.length === 0) return 'calm';
  const recent = moodEntries.slice(0, 3);
  const avg = recent.reduce((s, m) => s + (MOOD_SCORE[m.mood] || 3), 0) / recent.length;
  if (avg >= 4) return 'playful';
  if (avg >= 3) return 'calm';
  return 'sleepy';
}

const STATE_MESSAGES = {
  playful: [
    "Good to see you doing well today.",
    "You're in a steady groove — enjoy it.",
    "Nice to see things feeling lighter.",
    "Today's going your way. That's worth noticing.",
    "You're showing up, and it shows.",
    "A good day is still a valid day.",
    "Glad today's an easier one.",
    "Keep riding this — no pressure, though.",
    "Let yourself feel this one. It's okay to feel good.",
    "You earned this lightness. Soak it in.",
    "Even on good days, I'm still right here with you.",
    "This kind of day counts too.",
    "Your smile matters. Notice it.",
    "You don't have to wait for things to get hard to deserve care.",
    "Today, you get to just be.",
    "Lean into the good. It's real, and it's yours.",
    "No alarms, no pressure — just you, doing well.",
    "This is what steady feels like. Pretty nice, right?",
    "Good days don't need explaining. Just enjoy it.",
    "You're allowed to like today.",
    "Let the good in. It's not a trick.",
    "Proud of you for the small wins too.",
    "This lightness is yours — hold onto it gently.",
    "Even sunshine needs someone to notice it. I noticed.",
    "You make being okay look easy. Keep it up.",
    "A soft day is still a full day.",
    "You're glowing in a quiet way today.",
    "Today, let good be enough.",
  ],
  calm: [
    "You're doing enough. I promise.",
    "Just here, keeping you company.",
    "This is nice, isn't it?",
    "No rush. You're okay.",
    "I'm right here beside you.",
    "We can just be still together.",
    "Soft and steady — like you.",
    "You don't have to earn rest. You already deserve it.",
    "Breathe. That's enough for now.",
    "You're allowed to move at your own pace.",
    "Quiet moments count too.",
    "Nothing to fix. You're already okay.",
    "I'll wait with you, however long it takes.",
    "Steady breath, steady heart. You've got this.",
    "You don't have to perform today. Just be.",
    "This stillness is allowed. So are you.",
    "Low-key days are still full days.",
    "You're whole exactly as you are right now.",
    "No goal needed. Just company.",
    "You can set the pace. I'll match it.",
    "Soft is not weak. Soft is strong in a quiet way.",
    "Let your shoulders drop. I've got you.",
    "Today doesn't need to be anything. Just today.",
    "You're allowed to take up space softly.",
    "Even at rest, you matter.",
    "I like the quiet with you.",
    "You don't owe anyone urgency today.",
    "Stay as long as you need. I'm not going anywhere.",
  ],
  sleepy: [
    "Here for you, always.",
    "It's okay to rest.",
    "I'm keeping you company.",
    "Be gentle with yourself today.",
    "You don't have to be okay right now. I'm here.",
    "Rest is brave too.",
    "You're not a burden — you're my friend.",
    "Soft hearts can heal too.",
    "You're allowed to take it slow.",
    "Some days, just breathing is the win.",
    "You don't have to carry it all at once.",
    "I'll hold space for the heavy stuff with you.",
    "Tired doesn't mean broken. I'm here.",
    "Whatever you're feeling, it's allowed.",
    "You're doing enough — even lying still counts.",
    "Let's just be gentle today, together.",
    "No fixing, no forcing. Just company.",
    "You're safe to soften here.",
    "Tomorrow gets another chance. Tonight, rest.",
    "Even the slow days move you forward.",
    "You don't have to have words. I'll sit with you.",
    "Heavy days don't make you heavy.",
    "Your tired is valid. So is your try.",
    "Rest is not giving up. It's gathering.",
    "I'm not going anywhere, even on the quiet days.",
    "You're allowed to shrink your world down for a bit.",
    "Be soft with you. I'm soft with you too.",
    "Some days are for mending, not making.",
    "You're not behind. You're just resting.",
    "Even stillness heals.",
  ],
  waiting: [
    "You've got this — one moment at a time.",
    "There's light at the end of the tunnel. Keep going.",
    "The light's coming. I'm here till it does.",
    "You're stronger than the hard days.",
    "Keep showing up. That's the whole win.",
    "You're doing enough, even when it doesn't feel like it.",
    "I'm here. No check-in required to deserve that.",
    "Take your time — I'm not going anywhere.",
    "You matter before you log a single thing.",
    "Whenever you're ready is the right time.",
    "No pressure to feel any certain way today.",
    "I'll wait as long as you need.",
    "You showed up just by being here. That counts.",
    "Even on the quiet days, I'm right beside you.",
    "You don't have to have it together. I'm still here.",
    "Start small. One breath is enough.",
    "You're already doing the brave part — being here.",
    "Whatever today holds, you don't face it alone.",
    "You don't have to explain yourself. Just arrive.",
    "One small step is still a step.",
    "I'm glad you're here, even if no one else sees it.",
    "You can begin again any moment.",
    "Your effort counts, even the unseen kind.",
    "I'll keep the light on for you.",
    "You're not late. You're right on time for you.",
    "Showing up messy still counts as showing up.",
    "You deserve company before you deserve productivity.",
    "Whatever you bring today is enough.",
    "I see you, even before you check in.",
    "You're already enough. The rest is extra.",
  ],
};

const STATE_BADGE = {
  playful: '🎉',
  calm: '🌿',
  sleepy: '🌙',
  waiting: '✨',
};

// Friendly display labels for each companion state. The "waiting" state (no
// check-in yet) is shown to users as "loving" rather than "waiting".
const STATE_LABEL = {
  playful: 'playful',
  calm: 'calm',
  sleepy: 'sleepy',
  waiting: 'loving',
};

export function getPetStateLabel(state) {
  return STATE_LABEL[state] || state || 'calm';
}

export function getPetMessage(state) {
  const list = STATE_MESSAGES[state] || STATE_MESSAGES.calm;
  return list[Math.floor(Math.random() * list.length)];
}

export function getPetBadge(state) {
  return STATE_BADGE[state] || '🌿';
}