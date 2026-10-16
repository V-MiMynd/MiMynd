import { useEffect } from 'react';

// Helper: hex to "H S% L%" string for CSS custom properties
function hexToHsl(hex) {
  let r = parseInt(hex.slice(1,3),16)/255;
  let g = parseInt(hex.slice(3,5),16)/255;
  let b = parseInt(hex.slice(5,7),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b);
  let h, s, l = (max+min)/2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d/(2-max-min) : d/(max+min);
    switch(max) {
      case r: h = ((g-b)/d + (g<b?6:0))/6; break;
      case g: h = ((b-r)/d + 2)/6; break;
      default: h = ((r-g)/d + 4)/6;
    }
  }
  return `${Math.round(h*360)} ${Math.round(s*100)}% ${Math.round(l*100)}%`;
}

function t(hex) { return hexToHsl(hex); }

// Toggle a `theme-dark` class on <html> when the ACTIVE background is dark
// (either a dark biome, or a light biome darkened by system dark mode). CSS
// uses this to remap hardcoded light-theme text/surface utilities to the theme
// tokens so text stays readable on dark backgrounds.
function syncThemeDarkClass() {
  const root = document.documentElement;
  const bg = root.style.getPropertyValue('--background') || '';
  const m = bg.match(/(\d+(?:\.\d+)?)%\s*$/);
  const l = m ? parseFloat(m[1]) : 100;
  root.classList.toggle('theme-dark', l < 40);
}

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
    '--muted-foreground': t('#5C6675'),
    '--accent': '230 50% 93%',
    '--accent-foreground': '232 55% 40%',
    '--border': '215 25% 88%',
    '--input': '215 25% 88%',
    '--ring': '232 55% 58%',
  },

  // 🌲 Forest Mist
  forest: {
    '--background': t('#CAD2C5'),
    '--foreground': t('#1B4332'),
    '--card': t('#B7E4C7'),
    '--card-foreground': t('#1B4332'),
    '--primary': t('#3E7C59'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#84A98C'),
    '--secondary-foreground': t('#123528'),
    '--muted': t('#A4C3B2'),
    '--muted-foreground': t('#1E4A3C'),
    '--accent': t('#4E7061'),
    '--accent-foreground': '0 0% 100%',
    '--border': t('#84A98C'),
    '--input': t('#84A98C'),
    '--ring': t('#3E7C59'),
  },

  // 🌊 Deep Ocean
  ocean: {
    '--background': t('#001F3F'),
    '--foreground': t('#E0FBFC'),
    '--card': t('#14213D'),
    '--card-foreground': t('#E0FBFC'),
    '--primary': t('#1E6091'),
    '--primary-foreground': t('#E0FBFC'),
    '--secondary': t('#1B4965'),
    '--secondary-foreground': t('#E0FBFC'),
    '--muted': t('#0A2540'),
    '--muted-foreground': t('#E0FBFC'),
    '--accent': t('#2A6F97'),
    '--accent-foreground': t('#E0FBFC'),
    '--border': t('#274C77'),
    '--input': t('#274C77'),
    '--ring': t('#2A6F97'),
  },

  // 💜 Lavender Dream
  lavender: {
    '--background': t('#F3D1F4'),
    '--foreground': t('#5A189A'),
    '--card': t('#E6CCFF'),
    '--card-foreground': t('#5A189A'),
    '--primary': t('#9D4EDD'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#B185DB'),
    '--secondary-foreground': t('#35107A'),
    '--muted': t('#D0A2F7'),
    '--muted-foreground': t('#5A1E8C'),
    '--accent': t('#7E22CE'),
    '--accent-foreground': '0 0% 100%',
    '--border': t('#B185DB'),
    '--input': t('#B185DB'),
    '--ring': t('#9D4EDD'),
  },

  // 🌅 Sunrise Gold
  sunrise: {
    '--background': t('#FFF3B0'),
    '--foreground': t('#663F00'),
    '--card': t('#FFE066'),
    '--card-foreground': t('#7A4E00'),
    '--primary': t('#C2410C'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#FF9F1C'),
    '--secondary-foreground': t('#4A2E00'),
    '--muted': t('#E9C46A'),
    '--muted-foreground': t('#5A3900'),
    '--accent': t('#FFB703'),
    '--accent-foreground': t('#4A2E00'),
    '--border': t('#E76F51'),
    '--input': t('#E76F51'),
    '--ring': t('#C2410C'),
  },

  // 🌙 Midnight Focus
  midnight: {
    '--background': t('#0B132B'),
    '--foreground': t('#EAEAEA'),
    '--card': t('#1B1B2F'),
    '--card-foreground': t('#EAEAEA'),
    '--primary': t('#3A506B'),
    '--primary-foreground': t('#EAEAEA'),
    '--secondary': t('#2E4057'),
    '--secondary-foreground': t('#EAEAEA'),
    '--muted': t('#1C2541'),
    '--muted-foreground': t('#9AA3AC'),
    '--accent': t('#4A4E69'),
    '--accent-foreground': t('#EAEAEA'),
    '--border': t('#2E4057'),
    '--input': t('#2E4057'),
    '--ring': t('#3A506B'),
  },

  // 🌸 Cherry Blossom
  cherry: {
    '--background': t('#FFF0F3'),
    '--foreground': t('#6D2E46'),
    '--card': t('#FFC8DD'),
    '--card-foreground': t('#6D2E46'),
    '--primary': t('#FF8FAB'),
    '--primary-foreground': t('#6D2E46'),
    '--secondary': t('#FFAFCC'),
    '--secondary-foreground': t('#6D2E46'),
    '--muted': t('#FFD6E0'),
    '--muted-foreground': t('#6D2E46'),
    '--accent': t('#F4ACB7'),
    '--accent-foreground': t('#6D2E46'),
    '--border': t('#F08080'),
    '--input': t('#F08080'),
    '--ring': t('#FF8FAB'),
  },

  // 🍃 Fresh Mint
  mint: {
    '--background': t('#F0FFF9'),
    '--foreground': t('#065F46'),
    '--card': t('#CBF3F0'),
    '--card-foreground': t('#065F46'),
    '--primary': t('#0F766E'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#6EE7B7'),
    '--secondary-foreground': t('#065F46'),
    '--muted': t('#B8F2E6'),
    '--muted-foreground': t('#065F46'),
    '--accent': t('#9FFFE0'),
    '--accent-foreground': t('#065F46'),
    '--border': t('#20A39E'),
    '--input': t('#20A39E'),
    '--ring': t('#0F766E'),
  },

  // 🏜️ Desert Sand
  desert: {
    '--background': t('#FAF3E0'),
    '--foreground': t('#5C3D2E'),
    '--card': t('#EAD7BB'),
    '--card-foreground': t('#5C3D2E'),
    '--primary': t('#8B6F47'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#E5C9A3'),
    '--secondary-foreground': t('#5C3D2E'),
    '--muted': t('#EAD7BB'),
    '--muted-foreground': t('#5C3D2E'),
    '--accent': t('#D8B384'),
    '--accent-foreground': t('#5C3D2E'),
    '--border': t('#A68A64'),
    '--input': t('#A68A64'),
    '--ring': t('#8B6F47'),
  },

  // ❄️ Arctic Frost
  arctic: {
    '--background': t('#F6FEFF'),
    '--foreground': t('#1F3F49'),
    '--card': t('#DFF3F5'),
    '--card-foreground': t('#1F3F49'),
    '--primary': t('#AED9E0'),
    '--primary-foreground': t('#1F3F49'),
    '--secondary': t('#B8F2E6'),
    '--secondary-foreground': t('#1F3F49'),
    '--muted': t('#EAF9FB'),
    '--muted-foreground': t('#1F3F49'),
    '--accent': t('#CDEDF6'),
    '--accent-foreground': t('#1F3F49'),
    '--border': t('#8ECED6'),
    '--input': t('#8ECED6'),
    '--ring': t('#AED9E0'),
  },

  // 🌸 Sakura Night
  sakura: {
    '--background': t('#1A0F1F'),
    '--foreground': t('#FFE5EC'),
    '--card': t('#2A1A2E'),
    '--card-foreground': t('#FFE5EC'),
    '--primary': t('#D6336C'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#5C2A3A'),
    '--secondary-foreground': t('#FFE5EC'),
    '--muted': t('#2A1A2E'),
    '--muted-foreground': t('#FF87AB'),
    '--accent': t('#C9184A'),
    '--accent-foreground': '0 0% 100%',
    '--border': t('#A4133C'),
    '--input': t('#A4133C'),
    '--ring': t('#D6336C'),
  },

  // 🌴 Jungle Deep
  jungle: {
    '--background': t('#081B0F'),
    '--foreground': t('#D8F3DC'),
    '--card': t('#123524'),
    '--card-foreground': t('#D8F3DC'),
    '--primary': t('#15803D'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#1B5E4A'),
    '--secondary-foreground': t('#D8F3DC'),
    '--muted': t('#123524'),
    '--muted-foreground': t('#52B788'),
    '--accent': t('#1F7A4D'),
    '--accent-foreground': '0 0% 100%',
    '--border': t('#3A7D6B'),
    '--input': t('#3A7D6B'),
    '--ring': t('#15803D'),
  },

  // 🌌 Aurora Borealis
  aurora: {
    '--background': t('#0D0221'),
    '--foreground': t('#E0FBFC'),
    '--card': t('#1B0C3A'),
    '--card-foreground': t('#E0FBFC'),
    '--primary': t('#00FFA3'),
    '--primary-foreground': t('#0D0221'),
    '--secondary': t('#3A2F5A'),
    '--secondary-foreground': t('#E0FBFC'),
    '--muted': t('#1B0C3A'),
    '--muted-foreground': t('#2DE2E6'),
    '--accent': t('#7F5AF0'),
    '--accent-foreground': t('#0A0018'),
    '--border': t('#3A2F5A'),
    '--input': t('#3A2F5A'),
    '--ring': t('#00FFA3'),
  },

  // 🌹 Rose Gold
  rose_gold: {
    '--background': t('#FFF1F2'),
    '--foreground': t('#6A3E46'),
    '--card': t('#F7CAD0'),
    '--card-foreground': t('#6A3E46'),
    '--primary': t('#C08497'),
    '--primary-foreground': t('#4A1F2B'),
    '--secondary': t('#E5989B'),
    '--secondary-foreground': t('#47202A'),
    '--muted': t('#F2D4D7'),
    '--muted-foreground': t('#6A3E46'),
    '--accent': t('#FFB4A2'),
    '--accent-foreground': t('#6A3E46'),
    '--border': t('#A26769'),
    '--input': t('#A26769'),
    '--ring': t('#C08497'),
  },

  // ⛈️ Stormy Seas
  storm: {
    '--background': t('#0B1D26'),
    '--foreground': t('#E0E1DD'),
    '--card': t('#1B2A34'),
    '--card-foreground': t('#E0E1DD'),
    '--primary': t('#3D5A80'),
    '--primary-foreground': t('#E0E1DD'),
    '--secondary': t('#2C3E50'),
    '--secondary-foreground': t('#E0E1DD'),
    '--muted': t('#293241'),
    '--muted-foreground': t('#98C1D9'),
    '--accent': t('#98C1D9'),
    '--accent-foreground': t('#0B1D26'),
    '--border': t('#4F6D7A'),
    '--input': t('#4F6D7A'),
    '--ring': t('#3D5A80'),
  },

  // 🍂 Autumn Leaves
  autumn: {
    '--background': t('#FFF4E6'),
    '--foreground': t('#582F0E'),
    '--card': t('#F6BD60'),
    '--card-foreground': t('#582F0E'),
    '--primary': t('#C44536'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#B84F0E'),
    '--secondary-foreground': '0 0% 100%',
    '--muted': t('#E6A57E'),
    '--muted-foreground': t('#582F0E'),
    '--accent': t('#9C6644'),
    '--accent-foreground': '0 0% 100%',
    '--border': t('#9A3412'),
    '--input': t('#9A3412'),
    '--ring': t('#C44536'),
  },

  // 🌃 Neon City
  neon: {
    '--background': t('#0A0A0A'),
    '--foreground': t('#FFFFFF'),
    '--card': t('#1A1A1A'),
    '--card-foreground': t('#FFFFFF'),
    '--primary': t('#FF00FF'),
    '--primary-foreground': t('#1A001A'),
    '--secondary': t('#444444'),
    '--secondary-foreground': t('#FFFFFF'),
    '--muted': t('#1A1A1A'),
    '--muted-foreground': t('#00FFFF'),
    '--accent': t('#39FF14'),
    '--accent-foreground': t('#0A0A0A'),
    '--border': t('#444444'),
    '--input': t('#444444'),
    '--ring': t('#FF00FF'),
  },

  // 🧊 Glacier Blue
  glacier: {
    '--background': t('#F1FAFF'),
    '--foreground': t('#023E8A'),
    '--card': t('#CAF0F8'),
    '--card-foreground': t('#023E8A'),
    '--primary': t('#0077A8'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#48CAE4'),
    '--secondary-foreground': t('#023E8A'),
    '--muted': t('#ADE8F4'),
    '--muted-foreground': t('#023E8A'),
    '--accent': t('#90E0EF'),
    '--accent-foreground': t('#023E8A'),
    '--border': t('#0077B6'),
    '--input': t('#0077B6'),
    '--ring': t('#0096C7'),
  },

  // 🎃 Harvest (Fall break-challenge reward) — golden yellow, burnt orange, olive & brown
  harvest: {
    '--background': t('#FBF3E8'),
    '--foreground': t('#314600'),
    '--card': t('#FFF8EC'),
    '--card-foreground': t('#314600'),
    '--primary': t('#c64b1e'),
    '--primary-foreground': '0 0% 100%',
    '--secondary': t('#f3ab09'),
    '--secondary-foreground': t('#314600'),
    '--muted': t('#F2E6CC'),
    '--muted-foreground': t('#5a2304'),
    '--accent': t('#314600'),
    '--accent-foreground': t('#f3ab09'),
    '--border': t('#c6985a'),
    '--input': t('#c6985a'),
    '--ring': t('#c64b1e'),
  },

  // 🏖️ Lagoon (Summer break-challenge reward) — beige with extra bluish teal, jasmine & magic-potion pink
  lagoon: {
    '--background': t('#F9F3DE'),
    '--foreground': t('#0e3a45'),
    '--card': t('#ffffff'),
    '--card-foreground': t('#0e3a45'),
    '--primary': t('#2ECFCA'),
    '--primary-foreground': t('#04303a'),
    '--secondary': t('#1FB6C9'),
    '--secondary-foreground': t('#04303a'),
    '--muted': t('#e2f3f1'),
    '--muted-foreground': t('#3a6a6a'),
    '--accent': t('#F8DF77'),
    '--accent-foreground': t('#3a2a00'),
    '--border': t('#cde8e6'),
    '--input': t('#cde8e6'),
    '--ring': t('#2ECFCA'),
    '--chart-1': t('#2ECFCA'),
    '--chart-2': t('#1FB6C9'),
    '--chart-3': t('#14B8A6'),
    '--chart-4': t('#FF4E62'),
    '--chart-5': t('#F8DF77'),
  },

  // ❄️ Snowfall (Winter) — soft blue, light blue, pale blue, peach & grey
  snowfall: {
    '--background': t('#dcdbd5'),
    '--foreground': t('#2B4A6B'),
    '--card': t('#C9DCEE'),
    '--card-foreground': t('#2B4A6B'),
    '--primary': t('#5e99d1'),
    '--primary-foreground': t('#0B2136'),
    '--secondary': t('#9faecd'),
    '--secondary-foreground': t('#1C3A58'),
    '--muted': t('#dcdbd5'),
    '--muted-foreground': t('#3B5570'),
    '--accent': t('#f4cfbe'),
    '--accent-foreground': t('#4A2A18'),
    '--border': t('#9faecd'),
    '--input': t('#9faecd'),
    '--ring': t('#5e99d1'),
  },

  // 🪷 Lily Field (Spring break-challenge reward) — sage meadow with butter yellow,
  // peach, orange, green, mint, sky, lilac & lavender. Fewer red-leaning hues.
  lilyfield: {
    '--background': t('#c6d7b9'),
    '--foreground': t('#2e4a2e'),
    '--card': t('#ffffff'),
    '--card-foreground': t('#2e4a2e'),
    '--primary': t('#5e7b5b'),
    '--primary-foreground': t('#ffffff'),
    '--secondary': t('#f6d860'),
    '--secondary-foreground': t('#2e4a2e'),
    '--muted': t('#e8efe2'),
    '--muted-foreground': t('#46543A'),
    '--accent': t('#a9d6e5'),
    '--accent-foreground': t('#1a3a4a'),
    '--border': t('#d9e4cf'),
    '--input': t('#d9e4cf'),
    '--ring': t('#b79ce0'),
    '--chart-1': t('#f6d860'),
    '--chart-2': t('#5e7b5b'),
    '--chart-3': t('#f68f3c'),
    '--chart-4': t('#7fd8c0'),
    '--chart-5': t('#a9d6e5'),
  },

  // 🎃 Halloween — the same pumpkin, witch plum and moss green, dialled down to
  // softer, less glaring tones so long reading sessions stay easy on the eyes.
  halloween: {
    '--background': t('#4A3B5C'),
    '--foreground': t('#F2EBDF'),
    '--card': t('#564668'),
    '--card-foreground': t('#F2EBDF'),
    '--primary': t('#A65F14'),
    '--primary-foreground': t('#FFF6EA'),
    '--secondary': t('#7FA05A'),
    '--secondary-foreground': t('#1F2A12'),
    '--muted': t('#5F4E74'),
    '--muted-foreground': t('#EDE4F5'),
    '--accent': t('#DD9A52'),
    '--accent-foreground': t('#33200C'),
    '--border': t('#6E5A8A'),
    '--input': t('#6E5A8A'),
    '--ring': t('#A65F14'),
  },

  // 🎄 Christmas — red & green (more green), light red, white & gold
  christmas: {
    '--background': t('#f4fff4'),
    '--foreground': t('#C1121F'),
    '--card': t('#ffffff'),
    '--card-foreground': t('#C1121F'),
    '--primary': t('#C1121F'),
    '--primary-foreground': t('#ffffff'),
    '--secondary': t('#74d680'),
    '--secondary-foreground': t('#14401F'),
    '--muted': t('#e8f7e8'),
    '--muted-foreground': t('#C1121F'),
    '--accent': t('#74d680'),
    '--accent-foreground': t('#14401F'),
    '--border': t('#ff7878'),
    '--input': t('#ff7878'),
    '--ring': t('#C1121F'),
  },

  // 🍀 St Patrick's Day — bright green, dark green, soft yellow & brown-orange
  stpatricks: {
    '--background': t('#fff7cc'),
    '--foreground': t('#14532D'),
    '--card': t('#fff7cc'),
    '--card-foreground': t('#14532D'),
    '--primary': t('#0dbd18'),
    '--primary-foreground': t('#0B3D14'),
    '--secondary': t('#1ddb00'),
    '--secondary-foreground': t('#0B3D14'),
    '--muted': t('#fff7cc'),
    '--muted-foreground': t('#14532D'),
    '--accent': t('#d28526'),
    '--accent-foreground': t('#3A2405'),
    '--border': t('#0dbd18'),
    '--input': t('#0dbd18'),
    '--ring': t('#1ddb00'),
  },

  // 🎆 Fourth of July — red, white & more blue (less yellow)
  july4: {
    '--background': t('#eaf1fb'),
    '--foreground': t('#1a2a5a'),
    '--card': t('#ffffff'),
    '--card-foreground': t('#1a2a5a'),
    '--primary': t('#c1272d'),
    '--primary-foreground': t('#ffffff'),
    '--secondary': t('#1a3a8a'),
    '--secondary-foreground': t('#ffffff'),
    '--muted': t('#e6eefb'),
    '--muted-foreground': t('#3a4a7a'),
    '--accent': t('#2a4a9a'),
    '--accent-foreground': t('#ffffff'),
    '--border': t('#c8d4e8'),
    '--input': t('#c8d4e8'),
    '--ring': t('#1a3a8a'),
  },
};

export function applyTheme(themeKey) {
  const key = themeKey || 'default';
  const vars = THEME_VARS[key] || THEME_VARS.default;
  const root = document.documentElement;
  root.dataset.biome = key;

  // Clear all known theme vars first
  const allKeys = new Set();
  Object.values(THEME_VARS).forEach(v => Object.keys(v).forEach(k => allKeys.add(k)));
  allKeys.forEach(k => root.style.removeProperty(k));

  // Apply new theme vars
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  syncThemeDarkClass();

  // Inject override stylesheet
  let styleEl = document.getElementById('mimynd-theme-override');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'mimynd-theme-override';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `
    html, body { background: hsl(var(--background)) !important; }
  `;
}

export default function ThemeProvider({ themeKey, children }) {
  useEffect(() => {
    applyTheme(themeKey || 'default');
  }, [themeKey]);

  // Sync with system dark mode — darken light themes when device is in dark mode
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const resolveIsDark = () => {
      const stored = localStorage.getItem('mimynd-dark-mode');
      if (stored === 'true') return true;
      if (stored === 'false') return false;
      return mq.matches; // fall back to system
    };

    const applyWithDarkAdjust = (isDark) => {
      // Toggle Tailwind's `dark` class so `dark:` utilities respond to system
      // or manual dark mode (in addition to the CSS-variable overrides below).
      document.documentElement.classList.toggle('dark', !!isDark);
      const key = themeKey || 'default';
      const vars = THEME_VARS[key] || THEME_VARS.default;

      // Detect if this theme is already a dark theme (background lightness < 30%)
      const bgHsl = vars['--background'] || '';
      const lMatch = bgHsl.match(/(\d+(?:\.\d+)?)%\s*$/);
      const bgLightness = lMatch ? parseFloat(lMatch[1]) : 100;
      const isAlreadyDark = bgLightness < 30;

      if (isDark && !isAlreadyDark) {
        // Darken a light theme: override just the key surface/text vars
        const root = document.documentElement;
        Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));

        // Extract primary hue to tint the dark background
        const primaryHsl = vars['--primary'] || '262 80% 62%';
        const hueMatch = primaryHsl.match(/^(\d+)/);
        const hue = hueMatch ? hueMatch[1] : '222';

        // Darken surfaces with primary hue tint
        root.style.setProperty('--background', `${hue} 20% 9%`);
        root.style.setProperty('--card', `${hue} 18% 13%`);
        root.style.setProperty('--popover', `${hue} 18% 13%`);
        root.style.setProperty('--muted', `${hue} 15% 17%`);
        root.style.setProperty('--secondary', `${hue} 15% 17%`);

        // Make text white / near-white
        root.style.setProperty('--foreground', '0 0% 95%');
        root.style.setProperty('--card-foreground', '0 0% 95%');
        root.style.setProperty('--popover-foreground', '0 0% 95%');
        root.style.setProperty('--secondary-foreground', '0 0% 90%');
        root.style.setProperty('--muted-foreground', '215 15% 60%');

        // Borders
        root.style.setProperty('--border', `${hue} 15% 21%`);
        root.style.setProperty('--input', `${hue} 15% 21%`);

        // Inject override stylesheet
        let styleEl = document.getElementById('mimynd-theme-override');
        if (!styleEl) {
          styleEl = document.createElement('style');
          styleEl.id = 'mimynd-theme-override';
          document.head.appendChild(styleEl);
        }
        styleEl.textContent = `
          html, body { background: hsl(var(--background)) !important; }
        `;
        syncThemeDarkClass();
      } else {
        applyTheme(key);
      }
    };

    const handler = () => applyWithDarkAdjust(resolveIsDark());
    applyWithDarkAdjust(resolveIsDark());
    mq.addEventListener('change', handler);
    window.addEventListener('mimynd-dark-mode-change', handler);
    return () => {
      mq.removeEventListener('change', handler);
      window.removeEventListener('mimynd-dark-mode-change', handler);
    };
  }, [themeKey]);

  return children;
}