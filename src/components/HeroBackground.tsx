import { useEffect, useRef, useState, type RefObject } from 'react';
import { initHeroTopology, type HeroInstance } from '../lib/heroTopology';
import { useMotion } from '../lib/motion';

/**
 * Hero background: the WebGL topology mesh, with a pure-CSS fallback.
 *
 * This is the only ambient visual on the site — the full-page animated blur
 * that the prototype used was the main Lighthouse threat and has been removed —
 * so it carries the whole atmosphere on its own.
 *
 * The fallback is not an error state. If WebGL is unavailable, the context is
 * lost, or the shader fails to compile, the canvas is dropped and these
 * gradients stand in. Nobody sees a blank hero.
 */
/**
 * Current theme, read straight off <html data-theme>.
 *
 * Deliberately not `useTheme()`: that hook owns its own state, so a second
 * instance here would hold a separate copy and never hear about a toggle made
 * from the nav. Watching the attribute is correct whoever changes it —
 * the nav button, the pre-paint inline script, or the OS.
 */
function useThemeSignal() {
  const [theme, setTheme] = useState<string>(() =>
    typeof document === 'undefined'
      ? 'light'
      : document.documentElement.getAttribute('data-theme') ?? 'light',
  );
  useEffect(() => {
    const root = document.documentElement;
    const obs = new MutationObserver(() =>
      setTheme(root.getAttribute('data-theme') ?? 'light'),
    );
    obs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return theme;
}

export default function HeroBackground({
  heroRef,
  headlineRef,
}: {
  heroRef: RefObject<HTMLElement>;
  headlineRef: RefObject<HTMLElement>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const instance = useRef<HeroInstance | null>(null);
  const [fallback, setFallback] = useState(false);
  const { calm } = useMotion();
  const theme = useThemeSignal();

  // Initial calm value for the mount effect, without making it a dependency.
  const calmRef = useRef(calm);
  calmRef.current = calm;

  /*
   * Initialise exactly once. Theme and boring-mode changes are pushed into the
   * running instance below, never by re-running this effect.
   *
   * That distinction matters. An earlier version listed `calm` and `theme` as
   * dependencies, so every toggle tore the instance down and built a new one.
   * The teardown called loseContext() on the canvas; the rebuild then asked the
   * same canvas node for a WebGL context and got the same, now-lost one back.
   * Shaders will not compile on a lost context, the fallback path fired, and
   * the mesh vanished until a reload produced a fresh canvas. The two toggles
   * in the nav were, in effect, a "turn the background off" button.
   */
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    const inst = initHeroTopology({
      hero,
      canvas,
      headline: headlineRef.current,
      calm: calmRef.current,
      onFallback: () => setFallback(true),
    });
    instance.current = inst;
    return () => {
      inst.destroy();
      instance.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroRef, headlineRef]);

  useEffect(() => {
    instance.current?.setCalm(calm);
  }, [calm]);

  useEffect(() => {
    instance.current?.setPalette();
  }, [theme]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {!fallback && (
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      )}

      {fallback && (
        <>
          <div
            // md: only — the background holds still on phones, matching the
            // frozen WebGL frame this stands in for.
            className={`absolute -inset-[15%] ${calm ? '' : 'md:animate-drift'}`}
            style={{
              background: [
                'radial-gradient(38% 34% at 76% 30%, rgb(var(--brand-light) / .42) 0%, transparent 70%)',
                'radial-gradient(60% 55% at 78% 26%, rgb(var(--wash)) 0%, transparent 72%)',
                'radial-gradient(45% 40% at 12% 88%, rgb(var(--wash) / .9) 0%, transparent 70%)',
              ].join(','),
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle, rgb(var(--brand-deep) / .28) 0 1.1px, transparent 1.8px) 0 0/32px 32px',
              maskImage: 'radial-gradient(70% 80% at 22% 50%, transparent 20%, #000 75%)',
              WebkitMaskImage: 'radial-gradient(70% 80% at 22% 50%, transparent 20%, #000 75%)',
            }}
          />
        </>
      )}

      {/*
        Portrait scrim. The shader damps itself under the headline, but on a
        9:19.5 screen the proof line, lede and buttons sit well below that rect
        and would otherwise read against a live mesh. Desktop does not need it.
      */}
      <div className="absolute inset-x-0 bottom-0 h-[64%] bg-gradient-to-t from-paper via-paper/90 to-transparent md:hidden" />

      {/* Hand-off to the Ledger below. */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-paper to-transparent" />
    </div>
  );
}
