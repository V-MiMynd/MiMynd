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
  harvest:   { name: 'Hazel',  emoji: '🐿️' },
  lagoon:    { name: 'Tiki',   emoji: '🦩' },
  snowfall:  { name: 'Iceby',  emoji: '🦭' },
  lilyfield: { name: 'Buzz',   emoji: '🐝' },
  // Holiday biomes get a themed character as their companion.
  christmas:  { name: 'Santa',  emoji: '🎅' },
  halloween:  { name: 'Drac',   emoji: '🧛' },
  stpatricks: { name: 'Lucky',  emoji: '🧝' },
  july4:      { name: 'Sam',    emoji: '🦅' },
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

// The pet's voice. Every line is grounded, warm and low-pressure — company
// rather than encouragement, and never a nudge to do more or feel differently.
// The pet's affection is unconditional: nothing here is earned, tracked or
// withdrawn, and no line asks the user to check in, keep up a streak, or cheer
// up on the pet's behalf.
const STATE_MESSAGES = {
  playful: [
    "Good to see you doing okay today.",
    "You're in a steady groove. Enjoy it.",
    "Nice to see things feeling lighter.",
    "Today's going your way. That's worth noticing.",
    "A good day is still a valid day.",
    "Glad today's an easier one.",
    "You don't have to do anything with this good day. Just have it.",
    "Let yourself feel this one. It's okay to feel good.",
    "This kind of day counts too.",
    "No alarms, no pressure — just you, doing okay.",
    "Good days don't need explaining. Just enjoy it.",
    "You're allowed to like today.",
    "Let the good in. It's not a trick.",
    "A soft day is still a full day.",
    "I'm right here, good day or not.",
    "Today, let good be enough.",
  ],
  calm: [
    "You're doing enough. I promise.",
    "Just here, keeping you company.",
    "This is nice, isn't it?",
    "No rush. You're okay.",
    "I'm right here beside you.",
    "We can just be still together.",
    "Soft and steady. Like you.",
    "You don't have to earn rest. You already deserve it.",
    "Breathe. That's enough for now.",
    "You're allowed to move at your own pace.",
    "Quiet moments count too.",
    "Nothing to fix. You're already okay.",
    "I'll wait with you, however long it takes.",
    "You don't have to perform today. Just be.",
    "No goal needed. Just company.",
    "Let your shoulders drop. I've got you.",
    "You don't owe anyone urgency today.",
    "Stay as long as you need. I'm not going anywhere.",
  ],
  sleepy: [
    "Here for you. Always.",
    "It's okay to rest.",
    "I'm keeping you company.",
    "Be gentle with yourself today.",
    "You don't have to be okay right now. I'm here.",
    "You're not a burden. You're my friend.",
    "You're allowed to take it slow.",
    "Some days, just breathing is the win.",
    "You don't have to carry it all at once.",
    "I'll hold space for the heavy stuff with you.",
    "Tired doesn't mean broken. I'm here.",
    "Whatever you're feeling, it's allowed.",
    "You're doing enough. Even lying still counts.",
    "Let's just be gentle today, together.",
    "You're safe to soften here.",
    "You don't have to have words. I'll sit with you.",
    "Rest is not giving up. It's gathering.",
    "You're not behind. You're just resting.",
  ],
  waiting: [
    "I'm here. No check-in required to deserve that.",
    "Take your time. I'm not going anywhere.",
    "You matter before you log a single thing.",
    "Whenever you're ready is the right time.",
    "No pressure to feel any certain way today.",
    "You showed up just by being here.",
    "You don't have to have it together. I'm still here.",
    "I'm glad you're here, even if no one else sees it.",
    "You can begin again any moment.",
    "I'll keep the light on for you.",
    "You're not late. You're right on time for you.",
    "Showing up messy still counts as showing up.",
    "You deserve company before you deserve productivity.",
    "Whatever you bring today is enough.",
    "I see you, even before you check in.",
    "You're already enough. The rest is extra.",
    "Nothing to prove here. I'm just glad you came.",
    "Sit with me a while. That's all today has to be.",
  ],
};

// What the pet says when the user reaches for it — the softest words it has.
// Tapping the pet is a comfort, not a feature to use up, so these never hint at
// effort, progress or a next step.
const COMFORT_MESSAGES = [
  "Come here. I've got you.",
  "You don't have to say anything.",
  "I'm not going anywhere.",
  "You can put it down for a minute. I'll hold it with you.",
  "Whatever today is, you're not carrying it alone.",
  "You're allowed to need someone.",
  "I'm proud of you for still being here.",
  "Let's just breathe together for a second.",
  "Nothing about you needs fixing right now.",
  "You can be exactly as you are with me.",
  "If today is heavy, I'll stay right here beside you.",
  "You're safe here. Take your time.",
  "Even your hardest days don't make you hard to love.",
  "You don't have to be brave with me. You can just be tired.",
  "I'm on your side. No conditions.",
  "One small breath. That's the whole job right now.",
  "You're not too much. You've never been too much.",
  "I'll sit with you until it feels a little lighter.",
];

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

export function getComfortMessage() {
  return COMFORT_MESSAGES[Math.floor(Math.random() * COMFORT_MESSAGES.length)];
}

export function getPetBadge(state) {
  return STATE_BADGE[state] || '🌿';
}