import { useState } from 'react';
import { ROLES } from '../data/content';
import { Eyebrow, Reveal } from './primitives';

/**
 * Experience, with a proportional tenure bar above it.
 *
 * The bar shows ten years in one glance. It does honestly expose the three
 * short roles in 2020–2023 — but a reader works that out from the dates anyway,
 * and showing it deliberately, with the promotion marked, reads as confidence
 * rather than as something being hidden.
 */

const TOTAL_MONTHS = ROLES.reduce((sum, r) => sum + r.months, 0);

export default function Timeline() {
  const [hovered, setHovered] = useState<string | null>(null);

  // Oldest first, so the bar reads left-to-right as time moves forward.
  const chronological = [...ROLES].reverse();

  return (
    <section id="work" className="mx-auto w-full max-w-shell px-5 pt-16 sm:px-6 sm:pt-24">
      <Reveal>
        <Eyebrow right="Sep 2016 → present">Experience</Eyebrow>
        <h2 className="mb-8 max-w-[16ch] text-[clamp(26px,4vw,44px)] font-extrabold leading-[1.05] tracking-[-0.035em]">
          Ten years, six companies, and two of them insurance.
        </h2>
      </Reveal>

      {/* ── Tenure bar (desktop only — at 390px each segment would be 4px) ── */}
      <Reveal className="mb-10 hidden md:block">
        <div className="flex h-2.5 w-full gap-0.5 rounded-full" aria-hidden="true">
          {chronological.map((role, i) => (
            <div
              key={role.id}
              onMouseEnter={() => setHovered(role.id)}
              onMouseLeave={() => setHovered(null)}
              style={{ flexGrow: role.months }}
              className={`tenure-seg h-full cursor-default rounded-sm transition-all duration-300 ${
                role.current
                  ? 'bg-brand'
                  : hovered === role.id
                    ? 'bg-brand/70'
                    : i % 2 === 0
                      ? 'bg-ink/20 hover:bg-brand/50'
                      : 'bg-ink/10 hover:bg-brand/50'
              }`}
            >
              <span className="tenure-tip rounded-md bg-ink px-2.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-paper shadow-lg">
                {role.company} · {role.badge}
              </span>
              {/* Promotion tick: the strongest seniority signal on the page. */}
              {role.id === 'rabbitcare' && (
                <span className="absolute right-[16%] top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-paper ring-1 ring-brand" />
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] tracking-[0.1em] text-faint">
          <span>2016</span>
          <span className="text-brand">▲ promoted to Team Lead, Nov 2024</span>
          <span>now</span>
        </div>
      </Reveal>

      {/* ── Roles ───────────────────────────────────────────── */}
      <ol className="border-t border-line">
        {ROLES.map((role, i) => (
          <Reveal key={role.id} delay={Math.min(i, 3) * 0.05}>
            <li
              onMouseEnter={() => setHovered(role.id)}
              onMouseLeave={() => setHovered(null)}
              className={`group grid grid-cols-1 gap-x-6 gap-y-2 border-b border-line px-2 py-6 transition-colors duration-300 md:grid-cols-[140px_1fr_auto] md:px-3 ${
                hovered === role.id ? 'bg-brand/[0.05]' : ''
              }`}
            >
              {/* Date column — sticks to the top on mobile as you scroll the role. */}
              <div className="sticky top-[76px] z-[1] font-mono text-[11px] leading-relaxed tracking-[0.06em] text-muted md:static">
                {role.start}
                <span className="md:block"> — {role.end ?? 'present'}</span>
              </div>

              <div className="min-w-0">
                <h3 className="flex flex-wrap items-baseline gap-x-2.5 text-[17px] font-bold tracking-[-0.015em] sm:text-[19px]">
                  {role.title}
                  <span className="text-[13px] font-medium text-muted">{role.company}</span>
                </h3>

                {role.sub && (
                  <p className="mt-1 font-mono text-[11px] tracking-[0.04em] text-brand">
                    {role.sub}
                  </p>
                )}

                <p className="mt-2.5 max-w-[68ch] text-[13.5px] leading-relaxed text-ink/75">
                  {role.summary}
                </p>

                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {role.stack.map((s) => (
                    <li
                      key={s}
                      className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-muted transition-colors duration-300 group-hover:border-brand/30 group-hover:text-brandDeep"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* One axis for every badge: duration. */}
              <div className="justify-self-start font-mono text-[10px] font-semibold tracking-[0.1em] md:justify-self-end">
                <span
                  className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1.5 ${
                    role.current
                      ? 'bg-brand text-white'
                      : 'bg-wash text-brandDeep'
                  }`}
                >
                  {role.badge}
                </span>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>

      <p className="pt-4 font-mono text-[10px] tracking-[0.1em] text-faint">
        {(TOTAL_MONTHS / 12).toFixed(0)} years total · {ROLES.length} roles ·{' '}
        {ROLES.filter((r) => r.sub?.startsWith('Promoted')).length} promotion
      </p>
    </section>
  );
}
