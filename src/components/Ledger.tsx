import { LEDGER } from '../data/content';
import { CountUp, Reveal, Sparkline } from './primitives';

/**
 * The Ledger.
 *
 * Replaces the four gradient stat tiles that every bento template ships with.
 * Presented as a cost report — mono, tabular, hairline-ruled — because the
 * subject's whole identity is FinOps, and a ledger says "I count things"
 * without having to claim it.
 *
 * Every number here is one Nithees has published and can defend.
 */
export default function Ledger() {
  return (
    <section id="ledger" className="mx-auto w-full max-w-shell px-5 sm:px-6">
      <Reveal>
        <div className="card p-0">
          {/* Report header */}
          <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-3.5 sm:px-7">
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-brand">
              The ledger
            </h2>
            <p className="font-mono text-[10px] tracking-[0.12em] text-muted">
              Outcomes, not adjectives
            </p>
          </header>

          <ul className="divide-y divide-line">
            {LEDGER.map((row, i) => (
              <li
                key={row.label}
                className="ledger-row grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-4 hover:bg-brand/[0.04] sm:grid-cols-[1fr_120px_auto] sm:gap-6 sm:px-7 sm:py-5"
              >
                {/* Label + detail */}
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold tracking-tight sm:text-base">
                    {row.label}
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{row.detail}</p>
                </div>

                {/* Sparkline — hidden on the narrowest screens, where it would
                    be 60px wide and communicate nothing. */}
                <div className="hidden sm:block" aria-hidden="true">
                  <Sparkline points={row.trend} />
                </div>

                {/* The number */}
                <div className="ledger-num justify-self-end text-right font-mono text-[26px] font-semibold leading-none tracking-tight text-ink sm:text-[32px]">
                  <CountUp
                    value={row.value}
                    decimals={row.decimals ?? 0}
                    prefix={row.prefix ?? ''}
                    suffix={row.suffix ?? ''}
                  />
                </div>

                {/* Screen readers get the plain sentence, not the animation. */}
                <span className="sr-only">
                  {row.label}: {row.prefix ?? ''}
                  {row.value}
                  {row.suffix ?? ''}. {row.detail}.
                </span>

                {i === 0 && (
                  <span className="sr-only">
                    The following figures are outcomes from production engagements.
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
