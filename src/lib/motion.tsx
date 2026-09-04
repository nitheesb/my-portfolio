import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

/**
 * "Boring mode" — PROD_MODE=boring.
 *
 * A visible switch in the nav that turns off the hero shader, the cursor trail,
 * the reveals and every other bit of motion. It is a joke this audience gets,
 * and it doubles as the motion kill-switch the site needs anyway: one flag that
 * both the OS setting and the toggle feed into, so no component has to check
 * two things.
 */

type MotionState = {
  /** True when all decorative motion should be off. */
  calm: boolean;
  /** True only when the visitor explicitly chose boring mode. */
  boring: boolean;
  toggleBoring: () => void;
};

const Ctx = createContext<MotionState>({ calm: false, boring: false, toggleBoring: () => {} });

export function MotionProvider({ children }: { children: ReactNode }) {
  const [systemReduced, setSystemReduced] = useState(false);
  const [boring, setBoring] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setSystemReduced(mq.matches);
    on();
    mq.addEventListener('change', on);

    try {
      const stored = localStorage.getItem('boring');
      if (stored !== null) setBoring(stored === '1');
      // No stored preference and the OS wants calm: start boring, honestly
      // labelled, rather than silently half-animated.
      else if (mq.matches) setBoring(true);
    } catch {
      /* storage blocked */
    }

    return () => mq.removeEventListener('change', on);
  }, []);

  const toggleBoring = useCallback(() => {
    setBoring((b) => {
      const next = !b;
      try {
        localStorage.setItem('boring', next ? '1' : '0');
      } catch {
        /* storage blocked */
      }
      return next;
    });
  }, []);

  const calm = boring || systemReduced;

  useEffect(() => {
    document.documentElement.classList.toggle('calm', calm);
  }, [calm]);

  return <Ctx.Provider value={{ calm, boring, toggleBoring }}>{children}</Ctx.Provider>;
}

export const useMotion = () => useContext(Ctx);
