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
  ],
  waiting: [
    "You've got this — one moment at a time.",
    "There's light at the end of the tunnel. Keep going.",
    "The light's coming. I'm here till it does.",
    "You're stronger than the hard days.",
    "Keep showing up. That's the whole win.",
    "You're doing enough, even when it doesn't feel like it.",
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