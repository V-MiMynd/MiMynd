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

// Mood-specific reaction: the pet's idle animation + a floating expression
// emoji + aura tint change based on the user's most recently logged mood.
// `latestMood` is a MoodEntry.mood value ('great'|'good'|'okay'|'low'|'struggling'),
// or 'waiting' when there's no check-in today yet.
export function getPetReaction(latestMood) {
  switch (latestMood) {
    case 'great':
      return {
        animate: { y: [0, -26, 0], x: [0, 7, 0, -7, 0], rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] },
        transition: { duration: 1.3, repeat: Infinity, ease: 'easeInOut' },
        expression: '💕', behavior: 'prancing', aura: 'rgba(255,190,120,0.42)',
      };
    case 'good':
      return {
        animate: { y: [0, -16, 0], scale: [1, 1.07, 1] },
        transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' },
        expression: '✨', behavior: 'hopping', aura: 'rgba(255,221,120,0.34)',
      };
    case 'okay':
      return {
        animate: { x: [-7, 7, -7], y: [0, -5, 0] },
        transition: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
        expression: '🌿', behavior: 'strolling', aura: 'rgba(140,205,150,0.32)',
      };
    case 'low':
      return {
        animate: { y: [0, 7, 0], rotate: [0, 6, 0] },
        transition: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
        expression: '💧', behavior: 'resting its head', aura: 'rgba(120,150,220,0.32)',
      };
    case 'struggling':
      return {
        animate: { scaleY: [1, 0.92, 1], y: [0, -3, 0] },
        transition: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' },
        expression: '🌙', behavior: 'curled up', aura: 'rgba(90,110,170,0.34)',
      };
    case 'waiting':
      return {
        animate: { x: [-3, 3, -3], rotate: [-3, 3, -3], y: [0, -3, 0] },
        transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
        expression: '✨', behavior: 'looking for you', aura: 'rgba(180,160,220,0.32)',
      };
    default:
      return {
        animate: { y: [0, -8, 0] },
        transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
        expression: '', behavior: 'idling', aura: 'rgba(160,140,200,0.28)',
      };
  }
}