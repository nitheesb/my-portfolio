import { useEffect, useRef, useState } from 'react';

/** True when the OS asks for reduced motion. Every animation in the app gates on this. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

/** Desktop = has a real pointer. Drives whether the custom cursor mounts at all. */
export function useHasPointer() {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}

/**
 * Counts a number up when the element scrolls into view. Runs once.
 * Falls straight to the final value under reduced motion.
 *
 * Two wall-clock failsafes, because this animates *data*: a stalled rAF
 * leaving "14.4%" on a row labelled uptime is worse than showing nothing.
 *  - once the count starts, the final value is forced at duration + 300ms;
 *  - if the observer has not fired within 1.8s of mount, the final value is
 *    shown anyway (a late visitor sees the number, just without the count).
 */
export function useCountUp(target: number, decimals = 0, duration = 1400) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      setValue(target);
      return;
    }
    let raf = 0;
    let settle = 0;
    const finish = () => {
      cancelAnimationFrame(raf);
      setValue(target);
    };
    const failsafe = window.setTimeout(finish, 1800);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        settle = window.setTimeout(finish, duration + 300);
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          // easeOutExpo — fast arrival, gentle settle
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          setValue(Number((target * eased).toFixed(decimals)));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
      clearTimeout(settle);
    };
  }, [target, decimals, duration, reduced]);

  return { ref, value };
}

/** Whole years since a start date, so "10 yrs" never goes stale. */
export function yearsSince(iso: string) {
  const start = new Date(iso).getTime();
  return Math.floor((Date.now() - start) / (365.25 * 24 * 3600 * 1000));
}

/** Live clock in a fixed IANA zone. Ticks once a minute, not once a second. */
export function useZonedTime(timeZone: string) {
  const [now, setNow] = useState<string>('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return now;
}

/**
 * Reveal-on-scroll flag.
 *
 * Two failsafes, because everything below the hero is wrapped in this and
 * content that is invisible until JavaScript says otherwise is a bad bet:
 *
 *  - If IntersectionObserver is missing, reveal immediately.
 *  - If the observer has not fired within 1.2s of mount, reveal anyway. A page
 *    loaded in a background tab, a frozen webview, or a throttled renderer can
 *    leave the callback pending indefinitely; nobody should ever land on a
 *    blank page because a decorative animation never started.
 */
export function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return;
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);

    const failsafe = window.setTimeout(() => {
      setSeen(true);
      io.disconnect();
    }, 1200);

    return () => {
      io.disconnect();
      clearTimeout(failsafe);
    };
  }, [threshold]);

  return { ref, seen };
}

/**
 * Card spotlight, via one delegated listener rather than one per card.
 *
 * Each `.card--live` reads --mx/--my to place a radial highlight. Attaching a
 * pointermove handler to every card would mean a dozen React handlers and a
 * dozen getBoundingClientRect calls; this is one listener, rAF-throttled, that
 * only measures the card actually under the pointer.
 */
export function useCardSpotlight(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let ticking = false;
    let last: PointerEvent | null = null;

    const apply = () => {
      ticking = false;
      const e = last;
      if (!e) return;
      const card = (e.target as HTMLElement | null)?.closest?.('.card--live') as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(apply);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    // Touch: place the highlight where the finger lands, so the press state
    // lights up under the thumb rather than at the card's centre.
    document.addEventListener('pointerdown', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerdown', onMove);
    };
  }, [enabled]);
}
