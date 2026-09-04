import { useRef } from 'react';
import { PROFILE } from '../data/content';
import { useZonedTime, yearsSince } from '../lib/hooks';
import { Pulse } from './primitives';
import HeroBackground from './HeroBackground';
import PhotoCard from './PhotoCard';

/**
 * Hero: copy on the left, photo card on the right.
 *
 * Entrance is choreographed with CSS delays only — eyebrow, then each headline
 * word rising out of a blur, then proof line, lede, actions, and the photo card
 * arriving from the right with a slight rotate. Everything is `both`-filled so
 * the final state is identical to no animation, and `html.calm` removes all
 * of it in one rule.
 */

const HEADLINE_WORDS = ['I', 'keep', 'production', 'boring', '—', 'and', 'cloud', 'bills', 'smaller.'];
const HEADLINE_SHORT = ['I', 'keep', 'production', 'boring.'];

function Words({ words, base }: { words: string[]; base: number }) {
  return (
    <>
      {words.map((w, i) => {
        const isBrand = w.startsWith('boring');
        return (
          <span key={i} className="inline-block whitespace-pre">
            <span
              className={`rise-word ${isBrand ? 'grad' : ''}`}
              style={{ ['--d' as string]: `${base + i * 0.055}s` }}
            >
              {w}
            </span>
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </>
  );
}

export default function Hero() {
  const time = useZonedTime(PROFILE.timezone);
  const years = yearsSince(PROFILE.careerStart);
  const heroRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  return (
    <header
      ref={heroRef}
      id="top"
      className="relative overflow-hidden px-5 pb-32 pt-12 sm:px-6 md:min-h-[100svh] md:pb-24 md:pt-28"
    >
      <HeroBackground heroRef={heroRef} headlineRef={headlineRef} />

      <div className="relative z-10 mx-auto grid w-full max-w-shell items-center gap-10 md:min-h-[calc(100svh-13rem)] md:grid-cols-12 md:gap-8">
        {/* ── Copy ─────────────────────────────────────────── */}
        <div className="md:col-span-7">
          <div className="rise mb-6 flex flex-wrap items-center gap-2.5" style={{ ['--d' as string]: '0.05s' }}>
            <p className="flex items-center gap-2 rounded-full border border-line bg-paper/70 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted backdrop-blur-sm">
              <Pulse />
              Available
              {time && <span className="text-faint">· {time} {PROFILE.tzLabel}</span>}
            </p>
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted">
              {PROFILE.role} · {PROFILE.location}
            </p>
          </div>

          <h1
            ref={headlineRef}
            className="max-w-[13ch] text-[clamp(40px,6.2vw,76px)] font-extrabold leading-[1.0] tracking-[-0.045em]"
          >
            <span className="hidden sm:inline">
              <Words words={HEADLINE_WORDS} base={0.15} />
            </span>
            <span className="sm:hidden">
              <Words words={HEADLINE_SHORT} base={0.15} />
            </span>
          </h1>

          <ul
            className="rise mt-7 flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.03em] text-muted sm:gap-x-3 sm:gap-y-2 sm:text-[12px]"
            style={{ ['--d' as string]: '0.6s' }}
          >
            {[`${years} yrs`, ...PROFILE.proof.slice(1)].map((item, i) => (
              // Chips on phones — a wrapped inline list leaves a stray "·"
              // leading the second line. Inline with dots from sm: up.
              <li
                key={item}
                className="flex items-center gap-3 rounded-full border border-line bg-paper/70 px-2.5 py-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0"
              >
                {i > 0 && <span className="hidden text-brand/50 sm:inline" aria-hidden="true">·</span>}
                <span className={i === 0 ? 'font-semibold text-ink' : ''}>{item}</span>
              </li>
            ))}
          </ul>

          <p
            className="rise mt-6 max-w-[52ch] text-[15px] leading-relaxed text-ink/75 sm:text-[16.5px]"
            style={{ ['--d' as string]: '0.72s' }}
          >
            <span className="hidden sm:inline">{PROFILE.lede}</span>
            <span className="sm:hidden">{PROFILE.ledeShort}</span>
          </p>

          <div className="rise mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center" style={{ ['--d' as string]: '0.84s' }}>
            <a
              href="#contact"
              className="group col-span-2 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 sm:col-auto text-[14px] font-bold text-paper transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand hover:shadow-lg hover:shadow-brand/30"
            >
              Let's talk
              <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
            </a>
            <a
              href={PROFILE.resume}
              className="rounded-full border border-line bg-paper/70 px-5 py-3.5 text-center text-[14px] font-semibold backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand hover:text-brand"
            >
              CV (PDF)
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-line bg-paper/70 px-5 py-3.5 text-center text-[14px] font-semibold backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand hover:text-brand"
            >
              LinkedIn
            </a>
          </div>
        </div>

        {/* ── Photo card ───────────────────────────────────── */}
        <div className="rise-card mx-auto w-full max-w-[420px] md:col-span-5 md:col-start-8 md:max-w-none">
          <PhotoCard />
        </div>
      </div>
    </header>
  );
}
