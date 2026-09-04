import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CASE_STUDIES } from '../data/content';
import { Eyebrow, Reveal } from './primitives';

/**
 * Case studies — problem → approach → outcome.
 *
 * This is what the five-minute reader (the CTO) actually reads, and the old
 * site had none of it: numbers with no story behind them.
 *
 * Desktop: featured study spans 8 columns, the second 4.
 * Mobile: one horizontal scroll-snap rail. Exactly one rail on the whole site —
 * swipe is a native mobile pleasure, but three rails would read as laziness.
 */
export default function CaseStudies() {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Progress dots for the mobile rail. rAF-throttled so the scroll listener
  // never does layout work on the scroll thread.
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const i = Math.round(el.scrollLeft / (el.clientWidth * 0.88));
        setActive(Math.min(CASE_STUDIES.length - 1, Math.max(0, i)));
        ticking = false;
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="cases" className="mx-auto w-full max-w-shell px-5 pt-16 sm:px-6 sm:pt-24">
      <Reveal>
        <Eyebrow right={`${CASE_STUDIES.length} studies`}>Selected work</Eyebrow>
        <h2 className="mb-9 max-w-[18ch] text-[clamp(26px,4vw,44px)] font-extrabold leading-[1.05] tracking-[-0.035em]">
          The numbers above, with the story behind them.
        </h2>
      </Reveal>

      {/* ── Mobile: snap rail ───────────────────────────────── */}
      <div className="md:hidden">
        <div
          ref={railRef}
          className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="region"
          aria-label="Case studies, swipe horizontally"
        >
          {CASE_STUDIES.map((cs) => (
            <div key={cs.id} className="w-[88%] shrink-0 snap-center">
              <StudyCard study={cs} />
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-1.5 pt-1" aria-hidden="true">
          {CASE_STUDIES.map((cs, i) => (
            <span
              key={cs.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === active ? 'w-5 bg-brand' : 'w-1.5 bg-line'
              }`}
            />
          ))}
        </div>
      </div>

      {/* ── Desktop: 8/4 split ──────────────────────────────── */}
      <div className="hidden gap-3.5 md:grid md:grid-cols-12">
        {CASE_STUDIES.map((cs, i) => (
          <Reveal
            key={cs.id}
            delay={i * 0.06}
            className={cs.featured ? 'md:col-span-8' : 'md:col-span-4'}
          >
            <StudyCard study={cs} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function StudyCard({ study }: { study: (typeof CASE_STUDIES)[number] }) {
  return (
    <article className="card card--live flex h-full flex-col p-6 sm:p-7">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
          {study.company}
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <h3 className="text-[19px] font-bold leading-tight tracking-[-0.02em] sm:text-[22px]">
        {study.headline}
      </h3>
      <p className="mt-1 text-[13px] font-medium text-muted">{study.title}</p>

      <p className="mt-4 text-[13.5px] leading-relaxed text-ink/80">{study.problem}</p>

      <Disclosure label="How it was done">
        <ol className="mt-4 space-y-3">
          {study.approach.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 font-mono text-[10px] font-semibold text-brand/70">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-[13px] leading-relaxed text-ink/80">{step}</span>
            </li>
          ))}
        </ol>
      </Disclosure>

      {/* Outcomes pinned to the bottom so cards in a row align. */}
      <div className="mt-auto pt-5">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 sm:grid-cols-3">
          {study.outcome.map((o) => (
            <div key={o.label}>
              <div className="font-mono text-[19px] font-semibold leading-none tracking-tight text-brand">
                {o.metric}
              </div>
              <div className="mt-1 text-[11px] leading-snug text-muted">{o.label}</div>
            </div>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {study.stack.map((s) => (
            <li
              key={s}
              className="rounded-full border border-brand/20 bg-brand/[0.07] px-2.5 py-1 font-mono text-[10px] text-brandDeep"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/**
 * A disclosure that animates open. <details> cannot transition its height, so
 * this is a button + a grid whose single row goes 0fr → 1fr (see .disclose).
 * Keyboard and screen-reader semantics come from the native button and
 * aria-expanded / aria-controls, not from anything custom.
 */
function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-4 border-t border-line pt-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full items-center justify-between gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brand transition-colors hover:text-brandDeep"
      >
        <span>{label}</span>
        <span
          className={`text-[15px] leading-none transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
          aria-hidden="true"
        >
          +
        </span>
      </button>
      <div id={id} className="disclose" data-open={open}>
        <div>{children}</div>
      </div>
    </div>
  );
}
