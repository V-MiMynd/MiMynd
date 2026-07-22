import React from 'react';
import {
  Leaf, Cloud, Droplet, Waves, Sun, Moon, Star, Sparkles, Flame, Snowflake,
  Flower, Flower2, TreePine, Trees, Bird, Feather, Crown, Gem, Anchor, Bug,
  Fish, Cat, Dog, PawPrint, Palmtree,
} from 'lucide-react';

// Map of icon name -> lucide component. Used for both currency glyphs and avatars.
export const ICON_MAP = {
  Leaf, Cloud, Droplet, Waves, Sun, Moon, Star, Sparkles, Flame, Snowflake,
  Flower, Flower2, TreePine, Trees, Bird, Feather, Crown, Gem, Anchor, Bug,
  Fish, Cat, Dog, PawPrint, Palmtree,
};

// Emoji equivalents for shop item visuals (rendered Windows/Segoe-style via the
// app font stack). Keyed by the lucide icon name used in AVATARS_BY_BIOME.
export const ICON_EMOJI = {
  Leaf: '🍃', Cloud: '☁️', Droplet: '💧', Waves: '🌊', Sun: '☀️', Moon: '🌙',
  Star: '⭐', Sparkles: '✨', Flame: '🔥', Snowflake: '❄️', Flower: '🌸',
  Flower2: '🌺', TreePine: '🌲', Trees: '🌳', Bird: '🐦', Feather: '🪶',
  Crown: '👑', Gem: '💎', Anchor: '⚓', Bug: '🐛', Fish: '🐟', Cat: '🐱',
  Dog: '🐶', PawPrint: '🐾', Palmtree: '🌴',
};

// Per-biome shop identity + currency.
// Each theme is its own "biome" with its own reward currency and themed avatars.
export const BIOME_CONFIG = {
  default:  { shopName: 'Cloud Shop',    currency: 'Cloud',    icon: 'Cloud' },
  forest:   { shopName: 'Leaf Shop',     currency: 'Leaf',     icon: 'Leaf' },
  ocean:    { shopName: 'Shell Shop',    currency: 'Shell',    icon: 'Waves' },
  lavender: { shopName: 'Bloom Shop',   currency: 'Bloom',   icon: 'Flower' },
  sunrise:  { shopName: 'Sun Shop',      currency: 'Sun',     icon: 'Sun' },
  midnight: { shopName: 'Moon Shop',     currency: 'Moon',    icon: 'Moon' },
  cherry:   { shopName: 'Blossom Shop',  currency: 'Blossom',  icon: 'Flower2' },
  mint:     { shopName: 'Leaf Shop',     currency: 'Leaf',     icon: 'Leaf' },
  desert:   { shopName: 'Sun Shop',      currency: 'Sun',      icon: 'Sun' },
  arctic:   { shopName: 'Frost Shop',    currency: 'Snowflake',icon: 'Snowflake' },
  sakura:   { shopName: 'Blossom Shop',  currency: 'Blossom',  icon: 'Flower2' },
  jungle:   { shopName: 'Leaf Shop',     currency: 'Leaf',     icon: 'Leaf' },
  aurora:   { shopName: 'Spark Shop',    currency: 'Spark',    icon: 'Sparkles' },
  rose_gold:{ shopName: 'Gem Shop',      currency: 'Gem',      icon: 'Gem' },
  storm:    { shopName: 'Wave Shop',     currency: 'Wave',     icon: 'Waves' },
  autumn:   { shopName: 'Leaf Shop',     currency: 'Leaf',     icon: 'Leaf' },
  neon:     { shopName: 'Spark Shop',    currency: 'Spark',    icon: 'Sparkles' },
  glacier:  { shopName: 'Drop Shop',     currency: 'Drop',    icon: 'Droplet' },
};

export function getBiome(themeKey) {
  return BIOME_CONFIG[themeKey] || BIOME_CONFIG.default;
}

// Windows-3D emoji sets used for the themed floating background, keyed by biome.
export const BIOME_FLOAT_EMOJIS = {
  default:  ['☁️', '✨', '🕊️', '🪶', '🌤️', '⭐'],
  forest:   ['🍃', '🌲', '🌳', '🌿', '🐦', '⭐'],
  ocean:    ['🌊', '💧', '🐠', '⚓', '⭐', '🐚'],
  lavender: ['🌸', '✨', '🌺', '⭐', '💎', '🦋'],
  sunrise:  ['☀️', '🌅', '✨', '⭐', '🔥', '🪶'],
  midnight: ['🌙', '⭐', '✨', '💎', '🌌', '🪶'],
  cherry:   ['🌸', '🌺', '✨', '⭐', '🦋', '🪶'],
  mint:     ['🍃', '🌿', '💧', '⭐', '✨', '🌱'],
  desert:   ['☀️', '🌵', '🏜️', '⭐', '✨', '🐪'],
  arctic:   ['❄️', '🧊', '⛄', '⭐', '✨', '💧'],
  sakura:   ['🌸', '🌺', '✨', '⭐', '🦋', '🌙'],
  jungle:   ['🌴', '🌿', '🍃', '🐦', '⭐', '✨'],
  aurora:   ['✨', '🌌', '🌠', '💎', '⭐', '🦋'],
  rose_gold:['✨', '💎', '🌹', '👑', '⭐', '🌸'],
  storm:    ['⛈️', '🌊', '⚡', '💧', '⭐', '🌧️'],
  autumn:   ['🍂', '🍁', '🌰', '⭐', '✨', '🍃'],
  neon:     ['🌃', '✨', '⭐', '💎', '🔮', '🌟'],
  glacier:  ['🧊', '❄️', '💧', '⭐', '✨', '🌊'],
};

export function getBiomeFloatEmojis(themeKey) {
  return BIOME_FLOAT_EMOJIS[themeKey] || BIOME_FLOAT_EMOJIS.default;
}

// Themed avatars per biome. Keys are unique as `${biome}__${iconName}` so the
// same lucide icon can exist across biomes without colliding.
export const AVATARS_BY_BIOME = {
  default: [
    { key: 'default__Cloud',    name: 'Drifting Cloud', icon: 'Cloud',    cost: 0,   description: 'Calm skies ahead' },
    { key: 'default__Bird',     name: 'Sky Eagle',       icon: 'Bird',     cost: 80,  description: 'Free and light' },
    { key: 'default__Feather',  name: 'Soft Feather',    icon: 'Feather',  cost: 140, description: 'Gentle carry' },
    { key: 'default__Star',     name: 'Daystar',         icon: 'Star',     cost: 220, description: 'Bright above' },
    { key: 'default__Crown',    name: 'Skyline Crown',   icon: 'Crown',    cost: 300, description: 'Rule your calm' },
    { key: 'default__Sparkles', name: 'Clear Light',     icon: 'Sparkles', cost: 260, description: 'Glowing day' },
  ],
  forest: [
    { key: 'forest__Leaf',     name: 'Sprout',          icon: 'Leaf',     cost: 0,   description: 'Growing steady' },
    { key: 'forest__TreePine', name: 'Pine Soul',       icon: 'TreePine', cost: 80,  description: 'Rooted and calm' },
    { key: 'forest__Trees',    name: 'Canopy',          icon: 'Trees',    cost: 150, description: 'Stand tall together' },
    { key: 'forest__Bug',      name: 'Forest Friend',   icon: 'Bug',      cost: 100, description: 'Small but mighty' },
    { key: 'forest__Bird',     name: 'Woodland Bird',   icon: 'Bird',     cost: 200, description: 'Sings at dawn' },
    { key: 'forest__Flower',   name: 'Forest Bloom',   icon: 'Flower',   cost: 240, description: 'Quiet beauty' },
  ],
  ocean: [
    { key: 'ocean__Waves',  name: 'Soft Wave',     icon: 'Waves',  cost: 0,   description: 'Go with the flow' },
    { key: 'ocean__Fish',   name: 'Drift Fish',     icon: 'Fish',   cost: 80,  description: 'Calm currents' },
    { key: 'ocean__Droplet',name: 'Sea Drop',       icon: 'Droplet',cost: 120, description: 'Pure and simple' },
    { key: 'ocean__Anchor', name: 'Anchored',       icon: 'Anchor',cost: 200, description: 'Steady in the swell' },
    { key: 'ocean__Star',   name: 'Tide Star',      icon: 'Star',   cost: 240, description: 'Light below' },
    { key: 'ocean__Crown',  name: 'Deep Crown',     icon: 'Crown',  cost: 300, description: 'Ruler of the deep' },
  ],
  lavender: [
    { key: 'lavender__Flower',  name: 'Lavender Bloom', icon: 'Flower',  cost: 0,   description: 'Soft and soothing' },
    { key: 'lavender__Flower2',name: 'Petal Dream',     icon: 'Flower2', cost: 90,  description: 'Float gentle' },
    { key: 'lavender__Star',   name: 'Twilight Star',   icon: 'Star',    cost: 170, description: 'Quiet shine' },
    { key: 'lavender__Sparkles',name:'Dream Glow',       icon: 'Sparkles',cost: 220, description: 'Soft shimmer' },
    { key: 'lavender__Crown',  name: 'Bloom Crown',      icon: 'Crown',   cost: 300, description: 'Gentle reign' },
    { key: 'lavender__Gem',    name: 'Amethyst Gem',     icon: 'Gem',     cost: 340, description: 'Rare and calm' },
  ],
  sunrise: [
    { key: 'sunrise__Sun',     name: 'Morning Sun',    icon: 'Sun',     cost: 0,   description: 'Fresh start' },
    { key: 'sunrise__Feather', name: 'Gold Feather',    icon: 'Feather', cost: 90,  description: 'Warm lift' },
    { key: 'sunrise__Flame',   name: 'Kindled Spark',  icon: 'Flame',   cost: 160, description: 'Inner warmth' },
    { key: 'sunrise__Star',    name: 'Rising Star',     icon: 'Star',    cost: 200, description: 'Bright and early' },
    { key: 'sunrise__Sparkles',name:'Dawn Glow',       icon: 'Sparkles',cost: 240, description: 'First light' },
    { key: 'sunrise__Crown',   name: 'Sunrise Crown',  icon: 'Crown',   cost: 320, description: 'Own the morning' },
  ],
  midnight: [
    { key: 'midnight__Moon',    name: 'Night Moon',     icon: 'Moon',     cost: 0,   description: 'Quiet glow' },
    { key: 'midnight__Star',     name: 'Night Star',    icon: 'Star',     cost: 90,  description: 'Far and steady' },
    { key: 'midnight__Sparkles',name:'Constellation',  icon: 'Sparkles', cost: 170, description: 'Mapped in dark' },
    { key: 'midnight__Gem',     name: 'Midnight Gem',  icon: 'Gem',      cost: 240, description: 'Deep and rare' },
    { key: 'midnight__Crown',   name: 'Night Crown',   icon: 'Crown',    cost: 320, description: 'Rule the quiet hours' },
    { key: 'midnight__Feather', name: 'Owl Feather',   icon: 'Feather',  cost: 150, description: 'Wise and awake' },
  ],
  cherry: [
    { key: 'cherry__Flower2', name: 'Blossom',        icon: 'Flower2', cost: 0,   description: 'Soft petals' },
    { key: 'cherry__Flower',  name: 'Spring Bloom',   icon: 'Flower',  cost: 90,  description: 'Open gently' },
    { key: 'cherry__Feather', name: 'Petal Drift',    icon: 'Feather', cost: 150, description: 'Carried by wind' },
    { key: 'cherry__Star',    name: 'Sakura Star',   icon: 'Star',    cost: 200, description: 'Soft shine' },
    { key: 'cherry__Sparkles',name:'Blossom Glow',   icon: 'Sparkles',cost: 240, description: 'Fleeting beauty' },
    { key: 'cherry__Crown',   name: 'Blossom Crown', icon: 'Crown',   cost: 320, description: 'Spring reign' },
  ],
};

export function getBiomeAvatars(themeKey) {
  return AVATARS_BY_BIOME[themeKey] || AVATARS_BY_BIOME.default;
}

// Normalize a stored avatar key into the lucide icon name to render (if any).
function avatarIconName(key) {
  if (!key) return null;
  if (typeof key !== 'string') return null;
  if (key.includes('__')) {
    const icon = key.split('__')[1];
    return ICON_MAP[icon] ? icon : null;
  }
  return ICON_MAP[key] ? key : null;
}

// Resolve a stored avatar key to an emoji for shop visuals (Windows-style).
export function getAvatarEmoji(key) {
  const name = avatarIconName(key);
  return name ? (ICON_EMOJI[name] || '🌱') : (typeof key === 'string' && key ? key : '🌱');
}

// Render a stored avatar key: as a crisp lucide icon when it's a themed avatar,
// or fall back to emoji text for legacy emoji avatars.
export function BiomeAvatar({ name, className, fallback = '🌱' }) {
  const iconName = avatarIconName(name);
  if (iconName) {
    const Icon = ICON_MAP[iconName];
    return <Icon className={className} />;
  }
  return <span className={className}>{name || fallback}</span>;
}

// Render the currency glyph for a given theme (or the user's active theme).
export function CurrencyIcon({ theme, profile, className }) {
  const cfg = getBiome(theme || (profile && profile.active_theme) || 'default');
  const Icon = ICON_MAP[cfg.icon] || Leaf;
  return <Icon className={className} />;
}

// --- Balance helpers -------------------------------------------------------

// Read the balance for a biome. First time seeing a biome falls back to legacy
// `leaves` for the default biome; every other biome starts fresh at 0.
export function getBiomeBalance(profile, themeKey) {
  const t = themeKey || (profile && profile.active_theme) || 'default';
  const b = (profile && profile.balances) || {};
  if (b[t] !== undefined) return b[t];
  return t === 'default' ? (profile && profile.leaves || 0) : 0;
}

// Add currency to the active biome. Returns { balances, newBalance, prevBalance }
// so callers can persist `balances` and pass prevBalance to reward animations.
export function addBiomeCurrency(profile, amount, themeKey) {
  const t = themeKey || (profile && profile.active_theme) || 'default';
  const b = { ...((profile && profile.balances) || {}) };
  const prev = (t in b) ? b[t] : (t === 'default' ? (profile && profile.leaves || 0) : 0);
  b[t] = Math.max(0, prev + amount);
  return { balances: b, newBalance: b[t], prevBalance: prev };
}

// Subtract currency from a biome for a purchase. Returns null if insufficient.
export function spendBiomeCurrency(profile, cost, themeKey) {
  const t = themeKey || (profile && profile.active_theme) || 'default';
  const current = getBiomeBalance(profile, t);
  if (current < cost) return null;
  const b = { ...((profile && profile.balances) || {}) };
  b[t] = current - cost;
  return { balances: b, newBalance: b[t] };
}