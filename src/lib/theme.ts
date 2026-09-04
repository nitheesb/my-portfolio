import { useCallback, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

/**
 * Theme state. The initial value is already on <html> — index.html sets it
 * synchronously before first paint so dark-mode visitors never see a white
 * flash — so this hook reads that, it does not decide it.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark'
      : 'light',
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Storage blocked. The theme still applies for this session.
    }
  }, [theme]);

  // Follow the OS only while the visitor hasn't made an explicit choice.
  useEffect(() => {
    let hasChoice = false;
    try {
      hasChoice = localStorage.getItem('theme') !== null;
    } catch {
      /* ignore */
    }
    if (hasChoice) return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = (e: MediaQueryListEvent) => setTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  return { theme, toggle };
}
