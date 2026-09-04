import { useCallback, useEffect, useRef, useState } from 'react';
import { PHOTOS } from '../data/content';
import { useHasPointer } from '../lib/hooks';
import { useMotion } from '../lib/motion';

/**
 * Hero photo card.
 *
 * Three frames in a horizontal scroll-snap track; the studio headshot is the
 * one at rest. Swipe on touch, arrows or wheel on desktop, arrow keys when
 * focused. The card tilts a few degrees toward the pointer on hover — a
 * perspective transform on the wrapper, so the images themselves never
 * re-rasterise.
 *
 * Missing files show a labelled placeholder rather than a broken-image icon,
 * so the layout is judgeable before the photos are dropped in.
 */
export default function PhotoCard() {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const hasPointer = useHasPointer();
  const { calm } = useMotion();

  // Which frame is centred, from scroll position. rAF-throttled.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setIndex(Math.round(el.scrollLeft / el.clientWidth));
        ticking = false;
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const go = useCallback(
    (i: number) => {
      const el = trackRef.current;
      if (!el) return;
      const next = (i + PHOTOS.length) % PHOTOS.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    },
    [calm],
  );

  // Tilt toward the pointer. Pure CSS vars; the transform lives in index.css.
  const onMove = (e: React.PointerEvent) => {
    if (!hasPointer || calm) return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  };

  return (
    <div className="tilt-scene">
      <div
        ref={cardRef}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(index + 1);
          if (e.key === 'ArrowLeft') go(index - 1);
        }}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photos of Nithees"
        className="tilt-card group relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-wash ring-1 ring-line shadow-2xl shadow-brand/10 outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        {/* Frames */}
        <div
          ref={trackRef}
          className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {PHOTOS.map((p, i) => (
            <figure
              key={p.src}
              className="relative h-full w-full shrink-0 snap-center"
              aria-hidden={i !== index}
            >
              {/*
                Placeholder sits BEHIND the image, always rendered. A loaded
                photo simply covers it; a missing one hides itself on error and
                the label shows through. No hidden-attribute juggling.
              */}
              <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(150deg,rgb(var(--wash)),rgb(var(--paper)))] p-6 text-center">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">
                    Photo {String(i + 1).padStart(2, '0')}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-muted">public/photos/{p.placeholder}</p>
                </div>
              </div>
              <picture className="relative block h-full w-full">
                <source srcSet={p.src.replace(/\.jpg$/, '.webp')} type="image/webp" />
                <img
                  src={p.src}
                  alt={p.alt}
                  width={1000}
                  height={1250}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full select-none object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </picture>
            </figure>
          ))}
        </div>

        {/* Pointer-tracked sheen, desktop only. */}
        <div
          aria-hidden="true"
          className="tilt-sheen pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Caption strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/70 via-ink/20 to-transparent p-4 pt-14 text-white">
          <div>
            <p className="text-[14px] font-bold leading-tight tracking-tight">Nithees Balaji Mohan</p>
            <p className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-white/70">
              {PHOTOS[index]?.caption.toUpperCase()}
            </p>
          </div>
          <p className="font-mono text-[11px] tabular-nums tracking-[0.14em] text-white/80">
            {String(index + 1).padStart(2, '0')}
            <span className="text-white/40"> / {String(PHOTOS.length).padStart(2, '0')}</span>
          </p>
        </div>

        {/* Dots */}
        <div className="pointer-events-auto absolute left-1/2 top-4 flex -translate-x-1/2 gap-1.5 rounded-full bg-ink/25 p-1.5 backdrop-blur-md">
          {PHOTOS.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>

        {/* Arrows, desktop only, revealed on hover */}
        {hasPointer && (
          <>
            <ArrowButton side="left" onClick={() => go(index - 1)} />
            <ArrowButton side="right" onClick={() => go(index + 1)} />
          </>
        )}
      </div>
    </div>
  );
}

function ArrowButton({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === 'left' ? 'Previous photo' : 'Next photo'}
      className={`absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-paper/85 text-ink opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-brand hover:text-white group-hover:opacity-100 focus-visible:opacity-100 ${
        side === 'left' ? 'left-3 group-hover:-translate-x-0' : 'right-3'
      }`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d={side === 'left' ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
