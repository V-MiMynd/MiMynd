import { useEffect } from 'react';

const THEME_VARS = {
  default: {},
  forest: {
    '--background': '150 30% 97%',
    '--primary': '160 55% 40%',
    '--accent': '150 40% 90%',
    '--accent-foreground': '160 55% 30%',
  },
  ocean: {
    '--background': '210 40% 97%',
    '--primary': '210 75% 45%',
    '--accent': '210 50% 90%',
    '--accent-foreground': '210 75% 30%',
  },
  lavender: {
    '--background': '270 30% 97%',
    '--primary': '270 55% 55%',
    '--accent': '270 40% 90%',
    '--accent-foreground': '270 55% 35%',
  },
  sunrise: {
    '--background': '35 50% 97%',
    '--primary': '35 80% 50%',
    '--accent': '35 60% 90%',
    '--accent-foreground': '35 80% 30%',
  },
  midnight: {
    '--background': '222 30% 10%',
    '--foreground': '0 0% 93%',
    '--card': '222 30% 15%',
    '--card-foreground': '0 0% 93%',
    '--primary': '230 60% 65%',
    '--muted': '222 20% 20%',
    '--muted-foreground': '215 20% 65%',
    '--border': '222 20% 25%',
  },
};

export default function ThemeProvider({ themeKey, children }) {
  useEffect(() => {
    const root = document.documentElement;
    // Reset all known vars first
    Object.values(THEME_VARS).forEach(vars => {
      Object.keys(vars).forEach(k => root.style.removeProperty(k));
    });
    // Apply new theme
    const vars = THEME_VARS[themeKey] || {};
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  }, [themeKey]);

  return children;
}