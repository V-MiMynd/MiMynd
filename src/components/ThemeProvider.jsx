import { useEffect } from 'react';

// Each theme overrides ALL relevant CSS variables so the entire app changes
const THEME_VARS = {
  default: {
    '--background': '215 40% 97%',
    '--foreground': '222 30% 15%',
    '--card': '0 0% 100%',
    '--card-foreground': '222 30% 15%',
    '--primary': '232 55% 58%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '215 40% 93%',
    '--secondary-foreground': '222 30% 25%',
    '--muted': '215 30% 94%',
    '--muted-foreground': '215 20% 52%',
    '--accent': '230 50% 93%',
    '--accent-foreground': '232 55% 40%',
    '--border': '215 25% 88%',
    '--input': '215 25% 88%',
    '--ring': '232 55% 58%',
  },

  // 🌲 Forest Mist — deep refreshing greens, earthy and grounding
  forest: {
    '--background': '140 22% 96%',
    '--foreground': '150 30% 12%',
    '--card': '140 18% 99%',
    '--card-foreground': '150 30% 12%',
    '--primary': '152 42% 36%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '145 28% 88%',
    '--secondary-foreground': '152 35% 20%',
    '--muted': '143 22% 91%',
    '--muted-foreground': '150 18% 44%',
    '--accent': '148 35% 86%',
    '--accent-foreground': '152 42% 28%',
    '--border': '145 20% 84%',
    '--input': '145 20% 84%',
    '--ring': '152 42% 36%',
  },

  // 🌊 Deep Ocean — calm steel blues, oceanic depth
  ocean: {
    '--background': '205 38% 96%',
    '--foreground': '210 35% 14%',
    '--card': '205 30% 100%',
    '--card-foreground': '210 35% 14%',
    '--primary': '207 62% 42%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '205 40% 88%',
    '--secondary-foreground': '207 45% 22%',
    '--muted': '205 30% 91%',
    '--muted-foreground': '207 22% 48%',
    '--accent': '200 45% 86%',
    '--accent-foreground': '207 62% 32%',
    '--border': '205 28% 83%',
    '--input': '205 28% 83%',
    '--ring': '207 62% 42%',
  },

  // 💜 Lavender Dream — soft muted purples
  lavender: {
    '--background': '265 28% 97%',
    '--foreground': '268 28% 14%',
    '--card': '265 20% 100%',
    '--card-foreground': '268 28% 14%',
    '--primary': '265 45% 52%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '265 30% 90%',
    '--secondary-foreground': '265 35% 28%',
    '--muted': '265 22% 92%',
    '--muted-foreground': '265 18% 50%',
    '--accent': '260 38% 89%',
    '--accent-foreground': '265 45% 38%',
    '--border': '265 22% 85%',
    '--input': '265 22% 85%',
    '--ring': '265 45% 52%',
  },

  // 🌅 Sunrise Gold — warm amber, soft burnt orange
  sunrise: {
    '--background': '38 45% 97%',
    '--foreground': '30 35% 14%',
    '--card': '38 30% 100%',
    '--card-foreground': '30 35% 14%',
    '--primary': '32 70% 46%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '38 52% 89%',
    '--secondary-foreground': '32 50% 24%',
    '--muted': '38 38% 91%',
    '--muted-foreground': '32 25% 50%',
    '--accent': '40 58% 87%',
    '--accent-foreground': '32 70% 34%',
    '--border': '38 30% 83%',
    '--input': '38 30% 83%',
    '--ring': '32 70% 46%',
  },

  // 🌙 Midnight Focus — dark slate, cool indigo
  midnight: {
    '--background': '224 28% 10%',
    '--foreground': '220 18% 88%',
    '--card': '224 26% 14%',
    '--card-foreground': '220 18% 88%',
    '--primary': '228 55% 62%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '224 22% 20%',
    '--secondary-foreground': '220 18% 78%',
    '--muted': '224 20% 18%',
    '--muted-foreground': '220 14% 55%',
    '--accent': '228 30% 22%',
    '--accent-foreground': '228 55% 72%',
    '--border': '224 18% 22%',
    '--input': '224 18% 22%',
    '--ring': '228 55% 62%',
  },

  // 🌸 Cherry Blossom — delicate pinks, light rose
  cherry: {
    '--background': '340 30% 97%',
    '--foreground': '340 28% 14%',
    '--card': '340 20% 100%',
    '--card-foreground': '340 28% 14%',
    '--primary': '338 52% 52%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '340 38% 90%',
    '--secondary-foreground': '338 40% 28%',
    '--muted': '340 25% 92%',
    '--muted-foreground': '338 18% 50%',
    '--accent': '335 45% 88%',
    '--accent-foreground': '338 52% 38%',
    '--border': '340 22% 85%',
    '--input': '340 22% 85%',
    '--ring': '338 52% 52%',
  },

  // 🍃 Fresh Mint — light, airy, cool greens
  mint: {
    '--background': '158 38% 97%',
    '--foreground': '162 30% 12%',
    '--card': '158 25% 100%',
    '--card-foreground': '162 30% 12%',
    '--primary': '160 48% 44%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '158 40% 88%',
    '--secondary-foreground': '160 38% 22%',
    '--muted': '158 30% 91%',
    '--muted-foreground': '160 20% 48%',
    '--accent': '155 48% 86%',
    '--accent-foreground': '160 48% 32%',
    '--border': '158 28% 83%',
    '--input': '158 28% 83%',
    '--ring': '160 48% 44%',
  },

  // 🏜️ Desert Sand — warm taupes, dusty amber
  desert: {
    '--background': '38 32% 96%',
    '--foreground': '28 28% 14%',
    '--card': '38 22% 100%',
    '--card-foreground': '28 28% 14%',
    '--primary': '30 52% 44%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '38 38% 88%',
    '--secondary-foreground': '30 38% 24%',
    '--muted': '38 28% 91%',
    '--muted-foreground': '30 20% 50%',
    '--accent': '35 45% 86%',
    '--accent-foreground': '30 52% 34%',
    '--border': '38 25% 83%',
    '--input': '38 25% 83%',
    '--ring': '30 52% 44%',
  },

  // ❄️ Arctic Frost — cool silver, pale cyan
  arctic: {
    '--background': '200 35% 97%',
    '--foreground': '205 30% 14%',
    '--card': '200 25% 100%',
    '--card-foreground': '205 30% 14%',
    '--primary': '200 50% 46%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '200 38% 89%',
    '--secondary-foreground': '200 38% 24%',
    '--muted': '200 28% 91%',
    '--muted-foreground': '200 20% 50%',
    '--accent': '196 45% 87%',
    '--accent-foreground': '200 50% 35%',
    '--border': '200 25% 84%',
    '--input': '200 25% 84%',
    '--ring': '200 50% 46%',
  },

  // 🌸 Sakura Night — dark rose, deep burgundy
  sakura: {
    '--background': '335 25% 11%',
    '--foreground': '335 18% 88%',
    '--card': '335 22% 15%',
    '--card-foreground': '335 18% 88%',
    '--primary': '338 55% 58%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '335 20% 20%',
    '--secondary-foreground': '335 18% 78%',
    '--muted': '335 18% 18%',
    '--muted-foreground': '335 12% 55%',
    '--accent': '338 28% 22%',
    '--accent-foreground': '338 55% 70%',
    '--border': '335 18% 23%',
    '--input': '335 18% 23%',
    '--ring': '338 55% 58%',
  },

  // 🌴 Jungle Deep — dark rich greens
  jungle: {
    '--background': '155 30% 9%',
    '--foreground': '150 18% 85%',
    '--card': '155 28% 13%',
    '--card-foreground': '150 18% 85%',
    '--primary': '152 48% 44%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '155 22% 18%',
    '--secondary-foreground': '150 18% 75%',
    '--muted': '155 20% 16%',
    '--muted-foreground': '150 12% 52%',
    '--accent': '152 28% 20%',
    '--accent-foreground': '152 48% 60%',
    '--border': '155 18% 20%',
    '--input': '155 18% 20%',
    '--ring': '152 48% 44%',
  },

  // 🌌 Aurora Borealis — dark teal shifting to purple
  aurora: {
    '--background': '195 35% 9%',
    '--foreground': '190 18% 88%',
    '--card': '195 30% 13%',
    '--card-foreground': '190 18% 88%',
    '--primary': '172 55% 48%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '220 25% 18%',
    '--secondary-foreground': '190 18% 78%',
    '--muted': '205 22% 16%',
    '--muted-foreground': '190 14% 52%',
    '--accent': '270 28% 22%',
    '--accent-foreground': '172 55% 65%',
    '--border': '200 20% 20%',
    '--input': '200 20% 20%',
    '--ring': '172 55% 48%',
  },

  // ✨ Rose Gold — warm blush with golden undertones
  rose_gold: {
    '--background': '352 30% 97%',
    '--foreground': '345 28% 14%',
    '--card': '352 20% 100%',
    '--card-foreground': '345 28% 14%',
    '--primary': '345 45% 52%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '352 35% 90%',
    '--secondary-foreground': '345 35% 28%',
    '--muted': '352 25% 92%',
    '--muted-foreground': '345 18% 50%',
    '--accent': '20 45% 88%',
    '--accent-foreground': '345 45% 38%',
    '--border': '352 22% 85%',
    '--input': '352 22% 85%',
    '--ring': '345 45% 52%',
  },

  // ⛈️ Stormy Seas — cool slate, stormy blue-grey
  storm: {
    '--background': '215 25% 14%',
    '--foreground': '210 18% 86%',
    '--card': '215 22% 18%',
    '--card-foreground': '210 18% 86%',
    '--primary': '210 50% 52%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '215 20% 24%',
    '--secondary-foreground': '210 18% 76%',
    '--muted': '215 18% 20%',
    '--muted-foreground': '210 12% 52%',
    '--accent': '220 28% 26%',
    '--accent-foreground': '210 50% 68%',
    '--border': '215 18% 26%',
    '--input': '215 18% 26%',
    '--ring': '210 50% 52%',
  },

  // 🍂 Autumn Leaves — warm oranges, russet, amber
  autumn: {
    '--background': '28 38% 97%',
    '--foreground': '20 32% 14%',
    '--card': '28 25% 100%',
    '--card-foreground': '20 32% 14%',
    '--primary': '22 62% 44%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '28 42% 89%',
    '--secondary-foreground': '22 45% 24%',
    '--muted': '28 32% 91%',
    '--muted-foreground': '22 22% 50%',
    '--accent': '18 52% 87%',
    '--accent-foreground': '22 62% 34%',
    '--border': '28 28% 83%',
    '--input': '28 28% 83%',
    '--ring': '22 62% 44%',
  },

  // 🌃 Neon City — deep dark with vibrant violet/fuchsia
  neon: {
    '--background': '272 30% 7%',
    '--foreground': '280 18% 88%',
    '--card': '272 26% 11%',
    '--card-foreground': '280 18% 88%',
    '--primary': '285 65% 58%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '272 22% 16%',
    '--secondary-foreground': '280 18% 78%',
    '--muted': '272 20% 13%',
    '--muted-foreground': '280 14% 52%',
    '--accent': '300 30% 18%',
    '--accent-foreground': '285 65% 72%',
    '--border': '272 18% 18%',
    '--input': '272 18% 18%',
    '--ring': '285 65% 58%',
  },

  // 🧊 Glacier Blue — cool pale blue, clean and crisp
  glacier: {
    '--background': '202 42% 97%',
    '--foreground': '205 32% 14%',
    '--card': '202 30% 100%',
    '--card-foreground': '205 32% 14%',
    '--primary': '202 58% 46%',
    '--primary-foreground': '0 0% 100%',
    '--secondary': '202 40% 88%',
    '--secondary-foreground': '202 40% 24%',
    '--muted': '202 30% 91%',
    '--muted-foreground': '202 20% 50%',
    '--accent': '198 48% 86%',
    '--accent-foreground': '202 58% 35%',
    '--border': '202 28% 83%',
    '--input': '202 28% 83%',
    '--ring': '202 58% 46%',
  },
};

export function applyTheme(themeKey) {
  const root = document.documentElement;
  const allKeys = new Set();
  Object.values(THEME_VARS).forEach(vars => Object.keys(vars).forEach(k => allKeys.add(k)));
  allKeys.forEach(k => root.style.removeProperty(k));
  const vars = THEME_VARS[themeKey] || THEME_VARS.default;
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));

  // Inject/update override stylesheet so page-level hardcoded gradients yield to the theme
  let styleEl = document.getElementById('flockmind-theme-override');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'flockmind-theme-override';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `
    html, body { background: hsl(var(--background)) !important; }
    .min-h-screen:not([data-preserve-bg]) { background: hsl(var(--background)) !important; }
    .bg-card, .bg-white { background: hsl(var(--card)) !important; }
  `;
}

export default function ThemeProvider({ themeKey, children }) {
  useEffect(() => {
    applyTheme(themeKey);
  }, [themeKey]);

  return children;
}