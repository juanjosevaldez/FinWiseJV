import { createContext, useContext, useEffect, useState } from 'react';

export type ThemePref = 'light' | 'dark' | 'system';
const KEY = 'finwise-theme';

function apply(pref: ThemePref) {
  const dark = pref === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : pref === 'dark';
  document.documentElement.classList.toggle('dark', dark);
}

export function useTheme(): [ThemePref, (p: ThemePref) => void, boolean] {
  const [pref, setPref] = useState<ThemePref>(() => {
    try {
      const v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : 'system';
    } catch {
      return 'system';
    }
  });
  const [isDark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    apply(pref);
    setDark(document.documentElement.classList.contains('dark'));
    try {
      if (pref === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, pref);
    } catch {
      /* ignore */
    }
    if (pref !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => {
      apply('system');
      setDark(mq.matches);
    };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [pref]);
  return [pref, setPref, isDark];
}

export const ThemeContext = createContext<{ pref: ThemePref; setPref: (p: ThemePref) => void; isDark: boolean }>({
  pref: 'system',
  setPref: () => {},
  isDark: false,
});
export const useThemeContext = () => useContext(ThemeContext);
