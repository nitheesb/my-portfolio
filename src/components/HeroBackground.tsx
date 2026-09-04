import { useEffect, useRef, useState, type RefObject } from 'react';
import { initHeroTopology } from '../lib/heroTopology';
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
export default function HeroBackground({
  heroRef,
  headlineRef,
}: {
  heroRef: RefObject<HTMLElement>;
  headlineRef: RefObject<HTMLElement>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const { calm } = useMotion();

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    return initHeroTopology({
      hero,
      canvas,
      headline: headlineRef.current,
      calm,
      onFallback: () => setFallback(true),
    });
    // Re-initialising on `calm` is intentional: boring mode swaps the animated
    // loop for a single settled frame, and that decision is made at setup.
  }, [heroRef, headlineRef, calm]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {!fallback && (
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      )}

      {fallback && (
        <>
          <div
            className={`absolute -inset-[15%] ${calm ? '' : 'animate-drift'}`}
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
