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
    "You're glowing today! ✨",
    "I feel your good energy! 💫",
    "Let's keep this vibe going! 🎉",
  ],
  calm: [
    "Just vibing with you 😌",
    "This is nice, isn't it? 💜",
    "Calm and content 🌿",
  ],
  sleepy: [
    "Here for you, always 💜",
    "It's okay to rest 🌙",
    "I'm keeping you company 🤍",
  ],
  waiting: [
    "Hey! Missed you today 🥺",
    "Let's check in together? ✨",
    "I'm here when you're ready 💛",
  ],
};

const STATE_BADGE = {
  playful: '🎉',
  calm: '🌿',
  sleepy: '🌙',
  waiting: '✨',
};

export function getPetMessage(state) {
  const list = STATE_MESSAGES[state] || STATE_MESSAGES.calm;
  return list[Math.floor(Math.random() * list.length)];
}

export function getPetBadge(state) {
  return STATE_BADGE[state] || '🌿';
}