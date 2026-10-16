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

// Per-biome shop identity + currency name.
// Each theme is its own "biome" with its own currency name, glyph and avatars,
// but the balance itself is one shared number — see the balance helpers below.
export const BIOME_CONFIG = {
  default:   { biomeName: 'Cloud',    shopName: 'Cloud Shop',    currency: 'Cloud',     icon: 'Cloud' },
  forest:    { biomeName: 'Forest',   shopName: 'Leaf Shop',     currency: 'Leaf',     icon: 'Leaf' },
  ocean:     { biomeName: 'Ocean',    shopName: 'Shell Shop',    currency: 'Shell',     icon: 'Waves' },
  lavender:  { biomeName: 'Lavender', shopName: 'Bloom Shop',    currency: 'Bloom',     icon: 'Flower' },
  sunrise:   { biomeName: 'Sunrise',  shopName: 'Sun Shop',      currency: 'Sun',       icon: 'Sun' },
  midnight:  { biomeName: 'Midnight', shopName: 'Moon Shop',      currency: 'Moon',      icon: 'Moon' },
  cherry:    { biomeName: 'Cherry',   shopName: 'Blossom Shop',   currency: 'Blossom',   icon: 'Flower2' },
  mint:      { biomeName: 'Mint',     shopName: 'Leaf Shop',     currency: 'Leaf',      icon: 'Leaf' },
  desert:    { biomeName: 'Desert',   shopName: 'Sun Shop',      currency: 'Sun',       icon: 'Sun' },
  arctic:    { biomeName: 'Arctic',   shopName: 'Frost Shop',    currency: 'Snowflake', icon: 'Snowflake' },
  sakura:    { biomeName: 'Sakura',   shopName: 'Blossom Shop',   currency: 'Blossom',   icon: 'Flower2' },
  jungle:    { biomeName: 'Jungle',   shopName: 'Leaf Shop',     currency: 'Leaf',      icon: 'Leaf' },
  aurora:    { biomeName: 'Aurora',   shopName: 'Spark Shop',    currency: 'Spark',      icon: 'Sparkles' },
  rose_gold: { biomeName: 'Rose Gold',shopName: 'Gem Shop',      currency: 'Gem',       icon: 'Gem' },
  storm:     { biomeName: 'Storm',    shopName: 'Wave Shop',     currency: 'Wave',      icon: 'Waves' },
  autumn:    { biomeName: 'Autumn',   shopName: 'Leaf Shop',     currency: 'Leaf',      icon: 'Leaf' },
  neon:      { biomeName: 'Neon',     shopName: 'Spark Shop',    currency: 'Spark',      icon: 'Sparkles' },
  glacier:   { biomeName: 'Glacier',  shopName: 'Drop Shop',     currency: 'Drop',      icon: 'Droplet' },
  harvest:   { biomeName: 'Harvest',   shopName: 'Pumpkin Shop', currency: 'Pumpkin', icon: 'Leaf', currencyEmoji: '🎃' },
  lagoon:    { biomeName: 'Lagoon',    shopName: 'Reef Shop',    currency: 'Pearl',   icon: 'Waves' },
  snowfall:  { biomeName: 'Snowfall',  shopName: 'Frost Shop',   currency: 'Frost',   icon: 'Snowflake' },
  lilyfield: { biomeName: 'Lily Field',shopName: 'Petal Shop',   currency: 'Petal',   icon: 'Flower' },
  halloween:  { biomeName: 'Halloween', shopName: 'Candy Shop',   currency: 'Candy',   icon: 'Flame',    currencyEmoji: '🍬' },
  christmas:  { biomeName: 'Christmas', shopName: 'Gift Shop',    currency: 'Gift',    icon: 'Star',     currencyEmoji: '🎁' },
  stpatricks: { biomeName: 'St Patrick',shopName: 'Clover Shop',  currency: 'Clover',  icon: 'Leaf',     currencyEmoji: '🍀' },
  july4:      { biomeName: 'Fourth',    shopName: 'Sparkler Shop',currency: 'Sparkler',icon: 'Sparkles', currencyEmoji: '🎆' },
};

export function getBiome(themeKey) {
  return BIOME_CONFIG[themeKey] || BIOME_CONFIG.default;
}

// Windows-3D emoji sets used for the themed floating background, keyed by biome.
export const BIOME_FLOAT_EMOJIS = {
  default:  ['☁️', '⭐', '🌈', '🕊️', '🌟', '☀️'],
  forest:   ['🌳', '🌲', '🍃', '🌿', '🐦', '🍄'],
  ocean:    ['🌊', '💧', '🐟', '🐙', '⚓', '🐚'],
  lavender: ['🌸', '🌺', '🦋', '🌷', '💎', '🍡'],
  sunrise:  ['☀️', '🌅', '🔥', '🌇', '🪶', '🐤'],
  midnight: ['🌙', '⭐', '🌃', '💎', '🦉', '✨'],
  cherry:   ['🌸', '🌺', '🌷', '🦋', '🍃', '✨'],
  mint:     ['🍃', '🌿', '💧', '🌱', '🍀', '🐛'],
  desert:   ['☀️', '🏜️', '🌵', '🐪', '🌟', '🦂'],
  arctic:   ['❄️', '⛄', '🐧', '🧊', '💧', '⛸️'],
  sakura:   ['🌸', '🌺', '🌷', '🦋', '🌙', '✨'],
  jungle:   ['🌴', '🌿', '🍃', '🦜', '🐛', '🌺'],
  aurora:   ['✨', '🌌', '🌠', '💎', '💫', '🦌'],
  rose_gold:['💎', '🌹', '👑', '🎀', '💖', '🔮'],
  storm:    ['⛈️', '🌊', '⚡', '💧', '🌧️', '🌩️'],
  autumn:   ['🍂', '🍁', '🌰', '🍃', '💧', '💨'],
  neon:     ['🌃', '✨', '⭐', '💎', '🔮', '🌟'],
  glacier:  ['❄️', '🧊', '💧', '🌊', '🐧', '🐟'],
  harvest:   ['🎃', '🍂', '🌰', '🌾', '🍁', '🧡'],
  lagoon:    ['🏖️', '🏊', '🌊', '🐚', '☀️', '🦀'],
  snowfall:  ['💡', '✨', '🎄', '🎁', '⛄', '🔔', '⭐', '🎀'],
  lilyfield: ['🪷', '✨', '🌈', '🦋', '🐝', '🌷', '🌼', '🌻', '🌸', '🌺', '🌱', '🍃'],
  halloween:  ['🎃', '👻', '🦇', '🕷️', '🕸️', '🍬', '🌙'],
  christmas:  ['🎄', '🎁', '❄️', '⭐', '🔔', '🦌', '🕯️', '🎀'],
  stpatricks: ['🍀', '🌈', '🪙', '🎩', '🌿', '✨'],
  july4:      ['🎆', '🎇', '⭐', '🎈', '🎉', '✨'],
};

export function getBiomeFloatEmojis(themeKey) {
  return BIOME_FLOAT_EMOJIS[themeKey] || BIOME_FLOAT_EMOJIS.default;
}

// Optional per-biome background artwork (top-down isometric scene) shown behind
// the BiomePortalWindow card and the full-screen BiomePortal. A biome with no
// entry here falls back to the default tinted gradient.
export const BIOME_BACKGROUNDS = {};

export function getBiomeBackground(themeKey) {
  return BIOME_BACKGROUNDS[themeKey] || null;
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

  mint: [
    { key: 'mint__Leaf',     name: 'Fresh Mint',     icon: 'Leaf',     cost: 0,   description: 'Cool and clear' },
    { key: 'mint__Flower2',  name: 'Garden Bloom',   icon: 'Flower2',  cost: 90,  description: 'Soft bloom' },
    { key: 'mint__Droplet',  name: 'Dewdrop',        icon: 'Droplet',  cost: 150, description: 'Fresh mist' },
    { key: 'mint__Feather',  name: 'Mint Feather',  icon: 'Feather',  cost: 200, description: 'Light carry' },
    { key: 'mint__Sparkles', name: 'Cool Glow',      icon: 'Sparkles', cost: 240, description: 'Soft shimmer' },
    { key: 'mint__Crown',    name: 'Garden Crown',   icon: 'Crown',    cost: 320, description: 'Rule the garden' },
  ],
  desert: [
    { key: 'desert__Sun',      name: 'Desert Sun',   icon: 'Sun',      cost: 0,   description: 'Warm and bright' },
    { key: 'desert__Palmtree', name: 'Oasis Palm',   icon: 'Palmtree',cost: 90,  description: 'Shade and rest' },
    { key: 'desert__Flame',    name: 'Heat Spark',   icon: 'Flame',    cost: 160, description: 'Inner fire' },
    { key: 'desert__Star',     name: 'Dune Star',    icon: 'Star',     cost: 200, description: 'Night guide' },
    { key: 'desert__Sparkles', name: 'Mirage Glow',  icon: 'Sparkles', cost: 240, description: 'Shimmer above' },
    { key: 'desert__Crown',    name: 'Dune Crown',   icon: 'Crown',    cost: 320, description: 'Rule the dunes' },
  ],
  arctic: [
    { key: 'arctic__Snowflake',name: 'Ice Crystal',  icon: 'Snowflake',cost: 0,  description: 'Cool and unique' },
    { key: 'arctic__Droplet',  name: 'Melt Drop',    icon: 'Droplet',  cost: 90,  description: 'Pure and fresh' },
    { key: 'arctic__Feather',  name: 'Arctic Feather',icon: 'Feather',  cost: 150,description: 'Light in the cold' },
    { key: 'arctic__Star',     name: 'Polar Star',   icon: 'Star',     cost: 170, description: 'Cold bright' },
    { key: 'arctic__Sparkles', name: 'Frost Sparkle',icon: 'Sparkles', cost: 220,description: 'Frozen shimmer' },
    { key: 'arctic__Crown',    name: 'Ice Crown',    icon: 'Crown',    cost: 300, description: 'Rule the cold' },
  ],
  sakura: [
    { key: 'sakura__Flower2',  name: 'Night Blossom', icon: 'Flower2', cost: 0,   description: 'Bloom in dark' },
    { key: 'sakura__Flower',   name: 'Moon Bloom',     icon: 'Flower',  cost: 90,  description: 'Soft and pink' },
    { key: 'sakura__Feather',  name: 'Petal Drift',    icon: 'Feather', cost: 150, description: 'Carried by night' },
    { key: 'sakura__Star',     name: 'Sakura Star',    icon: 'Star',    cost: 200, description: 'Soft light' },
    { key: 'sakura__Sparkles', name: 'Petal Glow',     icon: 'Sparkles',cost: 240, description: 'Night shimmer' },
    { key: 'sakura__Crown',    name: 'Night Blossom Crown', icon: 'Crown', cost: 320, description: 'Spring night reign' },
  ],
  jungle: [
    { key: 'jungle__Trees',    name: 'Jungle Canopy', icon: 'Trees',    cost: 0,   description: 'Tall and wild' },
    { key: 'jungle__Bug',      name: 'Rainforest Bug',icon: 'Bug',      cost: 100, description: 'Small and bold' },
    { key: 'jungle__Bird',     name: 'Jungle Bird',   icon: 'Bird',     cost: 200, description: 'Calls through leaves' },
    { key: 'jungle__Flower',   name: 'Wild Bloom',    icon: 'Flower',   cost: 240, description: 'Bright in green' },
    { key: 'jungle__Palmtree', name: 'Palm Spirit',   icon: 'Palmtree', cost: 220, description: 'Reaches high' },
    { key: 'jungle__Crown',    name: 'Jungle Crown',  icon: 'Crown',    cost: 300, description: 'Rule the wild' },
  ],
  aurora: [
    { key: 'aurora__Sparkles', name: 'Aurora Spark',  icon: 'Sparkles', cost: 0,   description: 'Dancing light' },
    { key: 'aurora__Star',     name: 'North Star',    icon: 'Star',     cost: 90,  description: 'Steady and far' },
    { key: 'aurora__Moon',     name: 'Polar Moon',    icon: 'Moon',     cost: 150, description: 'Quiet north glow' },
    { key: 'aurora__Waves',    name: 'Light Wave',    icon: 'Waves',    cost: 170, description: 'Rippling glow' },
    { key: 'aurora__Gem',      name: 'Aurora Gem',    icon: 'Gem',      cost: 240, description: 'Color and rare' },
    { key: 'aurora__Crown',    name: 'Sky Crown',     icon: 'Crown',    cost: 300, description: 'Wear the sky' },
  ],
  rose_gold: [
    { key: 'rose_gold__Gem',     name: 'Rose Gem',     icon: 'Gem',      cost: 0,   description: 'Soft and precious' },
    { key: 'rose_gold__Flower',  name: 'Petite Rose',  icon: 'Flower',   cost: 90,  description: 'Gentle bloom' },
    { key: 'rose_gold__Feather', name: 'Gold Feather',icon: 'Feather',  cost: 150, description: 'Warm lift' },
    { key: 'rose_gold__Star',    name: 'Soft Star',    icon: 'Star',     cost: 170, description: 'Warm light' },
    { key: 'rose_gold__Sparkles',name: 'Gold Glow',   icon: 'Sparkles', cost: 220, description: 'Rose shimmer' },
    { key: 'rose_gold__Crown',   name: 'Rose Crown',  icon: 'Crown',    cost: 300, description: 'Soft reign' },
  ],
  storm: [
    { key: 'storm__Waves',   name: 'Storm Wave',   icon: 'Waves',    cost: 0,   description: 'Ride the swell' },
    { key: 'storm__Droplet',  name: 'Rain Drop',    icon: 'Droplet',  cost: 90,  description: 'Cool and clean' },
    { key: 'storm__Feather',  name: 'Grey Feather', icon: 'Feather',  cost: 150, description: 'Carried by wind' },
    { key: 'storm__Star',     name: 'Storm Star',   icon: 'Star',     cost: 170, description: 'Light through dark' },
    { key: 'storm__Cloud',    name: 'Thunder Cloud',icon: 'Cloud',    cost: 200, description: 'Heavy and bold' },
    { key: 'storm__Crown',    name: 'Storm Crown',  icon: 'Crown',    cost: 300, description: 'Rule the rain' },
  ],
  autumn: [
    { key: 'autumn__Leaf',     name: 'Maple Leaf',     icon: 'Leaf',     cost: 0,   description: 'Crisp and gold' },
    { key: 'autumn__Trees',    name: 'Autumn Tree',    icon: 'Trees',    cost: 80,  description: 'Rooted in fall' },
    { key: 'autumn__Feather',  name: 'Falling Feather',icon: 'Feather', cost: 150, description: 'Drifts down' },
    { key: 'autumn__Star',     name: 'Harvest Star',   icon: 'Star',     cost: 170, description: 'Warm guide' },
    { key: 'autumn__Sparkles', name: 'Golden Glow',    icon: 'Sparkles', cost: 220, description: 'Amber shimmer' },
    { key: 'autumn__Crown',    name: 'Harvest Crown',  icon: 'Crown',    cost: 300, description: 'Crown the season' },
  ],
  neon: [
    { key: 'neon__Sparkles', name: 'Neon Spark',  icon: 'Sparkles', cost: 0,   description: 'Electric glow' },
    { key: 'neon__Star',     name: 'Glow Star',   icon: 'Star',     cost: 90,  description: 'Bright in the dark' },
    { key: 'neon__Flame',    name: 'Neon Flame',  icon: 'Flame',    cost: 160, description: 'Hot current' },
    { key: 'neon__Bird',     name: 'City Bird',   icon: 'Bird',     cost: 200, description: 'Flies through light' },
    { key: 'neon__Gem',      name: 'Neon Gem',    icon: 'Gem',      cost: 240, description: 'Synthetic shine' },
    { key: 'neon__Crown',    name: 'Neon Crown',  icon: 'Crown',    cost: 320, description: 'Rule the city' },
  ],
  glacier: [
    { key: 'glacier__Droplet',  name: 'Ice Drop',    icon: 'Droplet',  cost: 0,   description: 'Crystal clear' },
    { key: 'glacier__Waves',    name: 'Glacier Wave',icon: 'Waves',    cost: 90,  description: 'Cool flow' },
    { key: 'glacier__Snowflake',name: 'Frost Flake',icon: 'Snowflake',cost: 150, description: 'Frozen star' },
    { key: 'glacier__Star',     name: 'Glacier Star',icon: 'Star',     cost: 200, description: 'Cold and bright' },
    { key: 'glacier__Sparkles', name: 'Ice Sparkle', icon: 'Sparkles', cost: 240, description: 'Glint of ice' },
    { key: 'glacier__Crown',    name: 'Frost Crown', icon: 'Crown',    cost: 320, description: 'Wear the cold' },
  ],
  harvest: [
    { key: 'harvest__Leaf',     name: 'Pumpkin Patch', icon: 'Leaf',     cost: 0,   description: 'Your fall break reward' },
    { key: 'harvest__Trees',    name: 'Harvest Tree',  icon: 'Trees',    cost: 80,  description: 'Rooted in fall' },
    { key: 'harvest__Feather',  name: 'Hedge Feather', icon: 'Feather',  cost: 150, description: 'Drifts down' },
    { key: 'harvest__Star',     name: 'Harvest Star',  icon: 'Star',     cost: 170, description: 'Warm guide' },
    { key: 'harvest__Sparkles', name: 'Lantern Glow',  icon: 'Sparkles', cost: 220, description: 'Amber shimmer' },
    { key: 'harvest__Crown',    name: 'Harvest Crown', icon: 'Crown',    cost: 300, description: 'Crown the season' },
  ],
  lagoon: [
    { key: 'lagoon__Waves',    name: 'Pool Wave',    icon: 'Waves',    cost: 0,   description: 'Your summer break reward' },
    { key: 'lagoon__Fish',     name: 'Tide Pool',    icon: 'Fish',    cost: 80,  description: 'Calm shallows' },
    { key: 'lagoon__Sun',      name: 'Beach Sun',    icon: 'Sun',     cost: 160, description: 'Endless summer' },
    { key: 'lagoon__Star',     name: 'Sand Star',    icon: 'Star',    cost: 200, description: 'Wash up bright' },
    { key: 'lagoon__Sparkles', name: 'Sea Sparkle',  icon: 'Sparkles',cost: 240, description: 'Glint on water' },
    { key: 'lagoon__Crown',    name: 'Reef Crown',   icon: 'Crown',   cost: 300, description: 'Rule the shallows' },
  ],
  snowfall: [
    { key: 'snowfall__Snowflake',name: 'First Snow',  icon: 'Snowflake',cost: 0,  description: 'Your winter break reward' },
    { key: 'snowfall__Star',     name: 'Winter Star', icon: 'Star',     cost: 90,  description: 'Cold and clear' },
    { key: 'snowfall__Moon',     name: 'Long Night',  icon: 'Moon',     cost: 150, description: 'Early dark' },
    { key: 'snowfall__Feather',  name: 'Snow Feather', icon: 'Feather',  cost: 200, description: 'Light in the cold' },
    { key: 'snowfall__Sparkles', name: 'Frost Glow',  icon: 'Sparkles', cost: 220, description: 'Holiday shimmer' },
    { key: 'snowfall__Crown',    name: 'Snow Crown',  icon: 'Crown',    cost: 300, description: 'Rule the frost' },
  ],
  lilyfield: [
    { key: 'lilyfield__Flower',  name: 'Field Lily',   icon: 'Flower',   cost: 0,   description: 'Your spring break reward' },
    { key: 'lilyfield__Leaf',     name: 'Meadow Leaf',  icon: 'Leaf',    cost: 80,  description: 'Soft and green' },
    { key: 'lilyfield__Flower2', name: 'Spring Bouquet',icon: 'Flower2', cost: 90,  description: 'Fresh bloom' },
    { key: 'lilyfield__Star',    name: 'Dew Star',     icon: 'Star',    cost: 170, description: 'Morning shine' },
    { key: 'lilyfield__Sparkles',name: 'Petal Glow',  icon: 'Sparkles',cost: 220, description: 'Soft shimmer' },
    { key: 'lilyfield__Crown',   name: 'Lily Crown',   icon: 'Crown',   cost: 300, description: 'Rule the meadow' },
  ],
  halloween: [
    { key: 'halloween__Flame',    name: 'Jack-o-Lantern', icon: 'Flame',    cost: 0,   description: 'Your spooky glow' },
    { key: 'halloween__Moon',    name: 'Harvest Moon',   icon: 'Moon',     cost: 90,  description: 'Lights the dark' },
    { key: 'halloween__Bird',    name: 'Night Bat',      icon: 'Bird',     cost: 150, description: 'Flies at dusk' },
    { key: 'halloween__Star',    name: 'Witch Star',     icon: 'Star',     cost: 170, description: 'Casts a glow' },
    { key: 'halloween__Sparkles',name: 'Spooky Spark',   icon: 'Sparkles', cost: 220, description: 'Eerie shimmer' },
    { key: 'halloween__Crown',   name: 'Pumpkin Crown',  icon: 'Crown',    cost: 300, description: 'Rule the night' },
  ],
  christmas: [
    { key: 'christmas__TreePine', name: 'Christmas Tree', icon: 'TreePine', cost: 0,   description: 'Your festive reward' },
    { key: 'christmas__Star',     name: 'Bethlehem Star',  icon: 'Star',     cost: 90,  description: 'Guides the way' },
    { key: 'christmas__Snowflake',name: 'Snow Flake',      icon: 'Snowflake',cost: 150, description: 'Cool and bright' },
    { key: 'christmas__Bird',     name: 'Robin',          icon: 'Bird',     cost: 200, description: 'Sings in snow' },
    { key: 'christmas__Gem',      name: 'Ornament',       icon: 'Gem',      cost: 240, description: 'Hangs with care' },
    { key: 'christmas__Crown',    name: 'Festive Crown',  icon: 'Crown',    cost: 300, description: 'Rule the season' },
  ],
  stpatricks: [
    { key: 'stpatricks__Leaf',     name: 'Shamrock',      icon: 'Leaf',     cost: 0,   description: 'Your lucky reward' },
    { key: 'stpatricks__Flower2',  name: 'Clover Bloom',  icon: 'Flower2',  cost: 90,  description: 'Soft and green' },
    { key: 'stpatricks__Gem',      name: 'Pot o Gold',    icon: 'Gem',      cost: 160, description: 'At the rainbow end' },
    { key: 'stpatricks__Star',     name: 'Lucky Star',    icon: 'Star',     cost: 200, description: 'Shines on you' },
    { key: 'stpatricks__Sparkles', name: 'Rainbow Glow',  icon: 'Sparkles', cost: 240, description: 'Color streak' },
    { key: 'stpatricks__Crown',    name: 'Emerald Crown', icon: 'Crown',    cost: 300, description: 'Rule the green' },
  ],
  july4: [
    { key: 'july4__Star',     name: 'Sparkler Star',  icon: 'Star',     cost: 0,   description: 'Your freedom reward' },
    { key: 'july4__Flame',    name: 'Firework',       icon: 'Flame',    cost: 90,  description: 'Lights the sky' },
    { key: 'july4__Sparkles', name: 'Firecracker',    icon: 'Sparkles', cost: 160, description: 'Pop and sparkle' },
    { key: 'july4__Bird',     name: 'Eagle',          icon: 'Bird',     cost: 200, description: 'Soars free' },
    { key: 'july4__Gem',      name: 'Liberty Gem',    icon: 'Gem',      cost: 240, description: 'Rare and bold' },
    { key: 'july4__Crown',    name: 'Freedom Crown',  icon: 'Crown',    cost: 300, description: 'Rule the parade' },
  ],
};

// Explicit, globally-unique emoji per avatar so no two avatars ever share the
// same glyph — even across biomes (avoids duplicate-looking Collection items).
export const AVATAR_EMOJI = {
  default__Cloud: '☁️', default__Bird: '🐦', default__Feather: '🪶', default__Star: '⭐', default__Crown: '👑', default__Sparkles: '⛅',
  forest__Leaf: '🌱', forest__TreePine: '🌲', forest__Trees: '🌳', forest__Bug: '🐛', forest__Bird: '🕊️', forest__Flower: '🌼',
  ocean__Waves: '🌊', ocean__Fish: '🐟', ocean__Droplet: '💧', ocean__Anchor: '⚓', ocean__Star: '🌟', ocean__Crown: '🐙',
  lavender__Flower: '🌸', lavender__Flower2: '🌺', lavender__Star: '💫', lavender__Sparkles: '✴️', lavender__Crown: '💍', lavender__Gem: '💜',
  sunrise__Sun: '☀️', sunrise__Feather: '🐓', sunrise__Flame: '🔥', sunrise__Star: '🌅', sunrise__Sparkles: '☄️', sunrise__Crown: '🤴',
  cherry__Flower2: '🌷', cherry__Flower: '🌻', cherry__Feather: '🦋', cherry__Star: '🌛', cherry__Sparkles: '🎆', cherry__Crown: '👸',
  mint__Leaf: '🍃', mint__Flower2: '🍀', mint__Droplet: '🌧️', mint__Feather: '🌬️', mint__Sparkles: '✳️', mint__Crown: '🧚',
  desert__Sun: '🌞', desert__Palmtree: '🌵', desert__Flame: '🌋', desert__Star: '🌕', desert__Sparkles: '🔅', desert__Crown: '👳',
  arctic__Snowflake: '⛄', arctic__Droplet: '🌦️', arctic__Feather: '🐧', arctic__Star: '❇️', arctic__Sparkles: '💠', arctic__Crown: '☃️',
  sakura__Flower2: '🏵️', sakura__Flower: '💮', sakura__Feather: '🐝', sakura__Star: '🌌', sakura__Sparkles: '🎇', sakura__Crown: '🧛',
  jungle__Trees: '🌴', jungle__Bug: '🐜', jungle__Bird: '🦜', jungle__Flower: '🌿', jungle__Palmtree: '🎄', jungle__Crown: '🦸',
  aurora__Sparkles: '🌐', aurora__Star: '🔭', aurora__Moon: '🌑', aurora__Waves: '🌈', aurora__Gem: '🔮', aurora__Crown: '🧙',
  rose_gold__Gem: '💝', rose_gold__Flower: '🌹', rose_gold__Feather: '🦢', rose_gold__Star: '💡', rose_gold__Sparkles: '💖', rose_gold__Crown: '🎀',
  storm__Waves: '⛈️', storm__Droplet: '💦', storm__Feather: '🦆', storm__Star: '⚡', storm__Cloud: '🌩️', storm__Crown: '🔱',
  autumn__Leaf: '🍁', autumn__Trees: '🌾', autumn__Feather: '🦃', autumn__Star: '🍂', autumn__Sparkles: '🌰', autumn__Crown: '🏅',
  neon__Sparkles: '🔆', neon__Star: '🌃', neon__Flame: '🕯️', neon__Bird: '🦅', neon__Gem: '🧿', neon__Crown: '🦹',
  glacier__Droplet: '🧊', glacier__Waves: '🐋', glacier__Snowflake: '🌨️', glacier__Star: '🌝', glacier__Sparkles: '❄️', glacier__Crown: '🎿',
  midnight__Moon: '🌜', midnight__Star: '🌠', midnight__Sparkles: '✨', midnight__Gem: '💎', midnight__Crown: '🦇', midnight__Feather: '🦉',
  harvest__Leaf: '🎃', harvest__Trees: '🧡', harvest__Feather: '🦔', harvest__Star: '🍯', harvest__Sparkles: '🪺', harvest__Crown: '🏆',
  lagoon__Waves: '🏊', lagoon__Fish: '🦀', lagoon__Sun: '🏖️', lagoon__Star: '🐬', lagoon__Sparkles: '🦈', lagoon__Crown: '🏄',
  snowfall__Snowflake: '🎁', snowfall__Star: '🦌', snowfall__Moon: '🏔️', snowfall__Feather: '🛷', snowfall__Sparkles: '🧦', snowfall__Crown: '⛸️',
  lilyfield__Flower: '🪷', lilyfield__Leaf: '🐞', lilyfield__Flower2: '💐', lilyfield__Star: '🪽', lilyfield__Sparkles: '🐌', lilyfield__Crown: '🪻',
  halloween__Flame: '🧛', halloween__Moon: '🌙', halloween__Bird: '🦇', halloween__Star: '🕸️', halloween__Sparkles: '👻', halloween__Crown: '🏰',
  christmas__TreePine: '🎅', christmas__Star: '🤶', christmas__Snowflake: '🔔', christmas__Bird: '🐣', christmas__Gem: '🧸', christmas__Crown: '⛪',
  stpatricks__Leaf: '☘️', stpatricks__Flower2: '🌼', stpatricks__Gem: '🪙', stpatricks__Star: '🌟', stpatricks__Sparkles: '🦄', stpatricks__Crown: '🎩',
  july4__Star: '⭐', july4__Flame: '💥', july4__Sparkles: '🎉', july4__Bird: '🦅', july4__Gem: '🗽', july4__Crown: '🎖️',
};

export function getBiomeAvatars(themeKey) {
  return AVATARS_BY_BIOME[themeKey] || AVATARS_BY_BIOME.default;
}

// Unique per-avatar emojis for the active biome (used by the transition overlay).
export function getBiomeAvatarEmojis(themeKey) {
  const list = AVATARS_BY_BIOME[themeKey] || AVATARS_BY_BIOME.default;
  const out = [];
  for (const a of list) {
    const e = AVATAR_EMOJI[a.key] || ICON_EMOJI[a.icon];
    if (e && !out.includes(e)) out.push(e);
  }
  return out;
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
  if (key && AVATAR_EMOJI[key]) return AVATAR_EMOJI[key];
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
  if (cfg.currencyEmoji) {
    return <span className={className} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{cfg.currencyEmoji}</span>;
  }
  const Icon = ICON_MAP[cfg.icon] || Leaf;
  return <Icon className={className} />;
}

// --- Balance helpers -------------------------------------------------------
//
// MiMynd has one currency. The number is the same in every biome — what you
// have in leaves is what you have in shells, candy or pearls — and only the
// name and the glyph change with the biome you are in. It is kept under a
// single key in `balances`. Older profiles that still hold one balance per
// biome are added up into that one number the first time their currency is
// read or changed, so nobody loses anything they already earned.

const POOL_KEY = 'pool';

// Everyone starts with this much in the pool.
export const STARTING_BALANCE = 100;

export function startingBalances() {
  return { [POOL_KEY]: STARTING_BALANCE };
}

// How much the user has, wherever it is currently kept.
export function getBiomeBalance(profile) {
  const b = (profile && profile.balances) || {};
  if (typeof b[POOL_KEY] === 'number') return b[POOL_KEY];
  const held = Object.values(b).filter((v) => typeof v === 'number');
  if (held.length > 0) return held.reduce((sum, v) => sum + v, 0);
  return (profile && profile.leaves) || 0;
}

// Add currency. Returns { balances, newBalance, prevBalance } so callers can
// persist `balances` and pass prevBalance to reward animations. Writing the
// pooled balance also folds any older per-biome balances into it.
export function addBiomeCurrency(profile, amount) {
  const prev = getBiomeBalance(profile);
  const newBalance = Math.max(0, prev + amount);
  return { balances: { [POOL_KEY]: newBalance }, newBalance, prevBalance: prev };
}

// Subtract currency for a purchase. Returns null if there is not enough.
export function spendBiomeCurrency(profile, cost) {
  const current = getBiomeBalance(profile);
  if (current < cost) return null;
  const newBalance = current - cost;
  return { balances: { [POOL_KEY]: newBalance }, newBalance };
}