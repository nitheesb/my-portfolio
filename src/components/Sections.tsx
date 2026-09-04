import { PHILOSOPHY, SERVICES, SKILLS, STATUS, filledCredentials } from '../data/content';
import { Eyebrow, Reveal } from './primitives';

/* ═══════════════════════════════════════════════════════════
   STATUS — "now" small, "most recently" carrying the story.
   ═══════════════════════════════════════════════════════════ */

export function Status() {
  return (
    <section className="mx-auto w-full max-w-shell px-5 pt-16 sm:px-6 sm:pt-24">
      <Reveal>
        <div className="card p-6 sm:p-8">
          <dl className="grid gap-6 sm:grid-cols-[auto_1fr] sm:gap-x-10 sm:gap-y-7">
            {[STATUS.now, STATUS.prev].map((s) => (
              <div key={s.label} className="contents">
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-brand sm:pt-1.5">
                  {s.label}
                </dt>
                <dd>
                  <p
                    className={
                      s.label === 'NOW'
                        ? 'text-[15px] font-semibold tracking-tight sm:text-base'
                        : 'text-[19px] font-bold leading-tight tracking-[-0.02em] sm:text-[24px]'
                    }
                  >
                    {s.text}
                  </p>
                  <p className="mt-1 text-[13px] text-muted">{s.detail}</p>
                </dd>
              </div>
            ))}
          </dl>

          {/*
            Credentials render only once they are filled in. An empty
            "Certifications:" line is worse than no line at all.
          */}
          {filledCredentials().length > 0 && (
            <ul className="mt-7 grid gap-x-8 gap-y-2 border-t border-line pt-6 sm:grid-cols-2">
              {filledCredentials().map((c) => (
                <li key={c.label} className="flex gap-3 font-mono text-[11px] leading-relaxed">
                  <span className="shrink-0 text-faint">{c.label}</span>
                  <span className="text-ink">{c.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   STACK — years, not self-graded percentages.
   ═══════════════════════════════════════════════════════════ */

export function Stack() {
  return (
    <section id="stack" className="mx-auto w-full max-w-shell px-5 pt-16 sm:px-6 sm:pt-24">
      <Reveal>
        <Eyebrow right="Depth, not breadth">Stack</Eyebrow>
        <h2 className="mb-9 max-w-[16ch] text-[clamp(26px,4vw,44px)] font-extrabold leading-[1.05] tracking-[-0.035em]">
          What I actually reach for.
        </h2>
      </Reveal>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map((group, i) => (
          <Reveal key={group.group} delay={Math.min(i, 4) * 0.05}>
            <div className="card card--live h-full p-6">
              <h3 className="mb-4 border-b border-line pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                {group.group}
              </h3>
              <ul className="space-y-3.5">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <div className="text-[14.5px] font-semibold tracking-tight">{item.name}</div>
                    <div className="mt-0.5 font-mono text-[11px] tracking-[0.03em] text-muted">
                      {item.note}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   HIRED FOR — four, not six.
   ═══════════════════════════════════════════════════════════ */

export function Services() {
  return (
    <section id="services" className="mx-auto w-full max-w-shell px-5 pt-16 sm:px-6 sm:pt-24">
      <Reveal>
        <Eyebrow right="Consulting · contract · full-time">Hired for</Eyebrow>
        <h2 className="mb-9 max-w-[16ch] text-[clamp(26px,4vw,44px)] font-extrabold leading-[1.05] tracking-[-0.035em]">
          What people bring me in to fix.
        </h2>
      </Reveal>

      <div className="grid gap-3.5 md:grid-cols-2">
        {SERVICES.map((svc, i) => (
          <Reveal key={svc.id} delay={Math.min(i, 3) * 0.05}>
            <article className="card card--live h-full p-6 sm:p-7">
              <div className="mb-4 flex items-center gap-3">
                <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-brand">
                  {svc.n}
                </span>
                <span className="h-px flex-1 bg-line" />
              </div>
              <h3 className="text-[18px] font-bold tracking-[-0.02em] sm:text-[20px]">
                {svc.title}
              </h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/75">{svc.body}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {svc.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] tracking-[0.05em] text-muted"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   PRINCIPLES
   ═══════════════════════════════════════════════════════════ */

export function Principles() {
  return (
    <section className="mx-auto w-full max-w-shell px-5 pt-16 sm:px-6 sm:pt-24">
      <Reveal>
        <Eyebrow>How I work</Eyebrow>
      </Reveal>
      <div className="grid gap-3.5 md:grid-cols-3">
        {PHILOSOPHY.map((p, i) => (
          <Reveal key={p.title} delay={Math.min(i, 3) * 0.05}>
            <div className="card h-full p-6">
              <h3 className="text-[16px] font-bold tracking-[-0.015em]">{p.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
