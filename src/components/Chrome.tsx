import { useEffect, useRef, useState } from 'react';
import { NAV, PROFILE } from '../data/content';
import { useMotion } from '../lib/motion';
import { useTheme } from '../lib/theme';
import { CopyEmail, Pulse } from './primitives';

/* ═══════════════════════════════════════════════════════════
   DESKTOP NAV — floating pill
   ═══════════════════════════════════════════════════════════ */

export function Nav() {
  const { theme, toggle } = useTheme();
  const { boring, toggleBoring } = useMotion();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // Highlight the nav item for whichever section owns the middle of the screen.
  useEffect(() => {
    const targets = NAV.map((n) => document.querySelector<HTMLElement>(n.href)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (!targets.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive('#' + hit.target.id);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.2, 0.5] },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label="Primary"
      className={`fixed left-1/2 top-4 z-[500] hidden -translate-x-1/2 items-center gap-1 rounded-full border border-line p-1.5 transition-all duration-500 md:flex ${
        scrolled ? 'bg-paper/80 shadow-lg shadow-ink/[0.06] backdrop-blur-xl' : 'bg-paper/50 backdrop-blur-md'
      }`}
    >
      <a
        href="#top"
        className="rounded-full px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.1em] transition-colors hover:bg-ink/5"
      >
        {PROFILE.initials}
      </a>
      <span className="mx-0.5 h-4 w-px bg-line" />

      {NAV.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? 'true' : undefined}
          className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors hover:bg-ink/5 hover:text-ink ${
            active === item.href ? 'bg-ink/[0.06] text-ink' : 'text-muted'
          }`}
        >
          {item.label}
        </a>
      ))}

      <span className="mx-0.5 h-4 w-px bg-line" />

      {/*
        PROD_MODE=boring — the headline, made interactive. It is also the
        motion kill-switch, so it earns its place twice.
      */}
      <button
        type="button"
        onClick={toggleBoring}
        aria-pressed={boring}
        title={boring ? 'Motion is off. Click to turn it back on.' : 'Turn off all motion'}
        className={`whitespace-nowrap rounded-full px-3 py-2 font-mono text-[10px] font-semibold tracking-[0.08em] transition-colors ${
          boring ? 'bg-brand text-white' : 'text-faint hover:bg-ink/5 hover:text-muted'
        }`}
      >
        PROD_MODE={boring ? 'boring' : 'fun'}
      </button>

      <button
        type="button"
        onClick={toggle}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        className="rounded-full px-3 py-2 text-[13px] transition-colors hover:bg-ink/5"
      >
        <span
          className={`inline-block transition-transform duration-500 ${theme === 'dark' ? 'rotate-[360deg]' : ''}`}
          aria-hidden="true"
        >
          {theme === 'dark' ? '☀' : '☾'}
        </span>
      </button>

      <a
        href={`mailto:${PROFILE.email}`}
        className="ml-0.5 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-paper transition-colors hover:bg-brand"
      >
        Get in touch
      </a>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════════
   MOBILE THUMB DOCK
   The two things a hiring manager on a phone wants — email and CV —
   one thumb away, always. Hides on scroll down, returns on scroll up.
   ═══════════════════════════════════════════════════════════ */

export function ThumbDock() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    let ticking = false;
    const on = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        // Ignore rubber-banding at the very top, and small jitters.
        if (y > 120 && Math.abs(y - lastY.current) > 8) {
          setHidden(y > lastY.current);
          if (y > lastY.current) setOpen(false);
        } else if (y <= 120) {
          setHidden(false);
        }
        lastY.current = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const share = async () => {
    const data = {
      title: PROFILE.name,
      text: `${PROFILE.name} — ${PROFILE.role}. ${PROFILE.proof.join(' · ')}`,
      url: PROFILE.site,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        navigator.vibrate?.(8);
      } else {
        await navigator.clipboard.writeText(PROFILE.site);
      }
    } catch {
      // User dismissed the sheet, or the API is unavailable. Nothing to do.
    }
    setOpen(false);
  };

  return (
    <>
      {/* Sections sheet */}
      <div
        className={`fixed inset-x-3 z-[560] transition-all duration-300 md:hidden ${
          open ? 'bottom-[84px] opacity-100' : 'pointer-events-none bottom-[68px] opacity-0'
        }`}
      >
        <div className="card overflow-hidden p-1.5">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-[15px] font-semibold active:bg-brand/10"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={share}
            className="block w-full rounded-xl px-4 py-3 text-left text-[15px] font-semibold text-brand active:bg-brand/10"
          >
            Send to a colleague
          </button>
        </div>
      </div>

      {/* Backdrop */}
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[550] bg-ink/20 backdrop-blur-[2px] md:hidden"
        />
      )}

      <div
        className={`safe-bottom fixed inset-x-3 bottom-0 z-[570] transition-transform duration-300 md:hidden ${
          hidden ? 'translate-y-[130%]' : 'translate-y-0'
        }`}
      >
        <div className="flex items-center gap-1.5 rounded-2xl border border-line bg-paper/90 p-1.5 shadow-xl shadow-ink/10 backdrop-blur-xl">
          <a
            href={`mailto:${PROFILE.email}`}
            className="flex-1 rounded-xl bg-brand py-3 text-center text-[14px] font-bold text-white active:scale-[0.97]"
          >
            Email
          </a>
          <a
            href={PROFILE.resume}
            className="flex-1 rounded-xl border border-line py-3 text-center text-[14px] font-semibold active:scale-[0.97]"
          >
            CV
          </a>
          <button
            type="button"
            onClick={() => {
              setOpen((o) => !o);
              navigator.vibrate?.(6);
            }}
            aria-expanded={open}
            className="flex-1 rounded-xl border border-line py-3 text-[14px] font-semibold active:scale-[0.97]"
          >
            Sections {open ? '▾' : '▴'}
          </button>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   CONTACT + FOOTER
   ═══════════════════════════════════════════════════════════ */

export function Contact() {
  return (
    <section id="contact" className="mx-auto w-full max-w-shell px-5 pt-16 sm:px-6 sm:pt-24">
      <div className="card relative overflow-hidden border-transparent bg-ink p-9 text-center sm:p-16">
        {/* Single warm bloom, drawn with a gradient rather than a blurred div. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60"
          style={{
            background:
              'radial-gradient(circle, rgb(var(--brand) / 0.55), transparent 65%)',
          }}
        />
        <div className="relative">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
            <Pulse />
            Available for {PROFILE.availableFor}
          </p>
          <h2 className="mx-auto max-w-[15ch] text-[clamp(26px,4.2vw,46px)] font-extrabold leading-[1.05] tracking-[-0.035em] text-white">
            Let's make your infrastructure boring.
          </h2>
          <p className="mx-auto mt-3 max-w-[46ch] text-[14.5px] leading-relaxed text-white/60">
            Consulting, contract or full-time. I read everything and reply within a day.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={`mailto:${PROFILE.email}`}
              className="rounded-full bg-white px-6 py-3.5 text-[14px] font-bold text-ink transition-colors hover:bg-brand hover:text-white"
            >
              {PROFILE.email}
            </a>
            <CopyEmail
              email={PROFILE.email}
              className="rounded-full border border-white/20 px-5 py-3.5 text-[14px] font-semibold text-white/80 transition-colors hover:border-white/50 hover:text-white"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden">
      {/* Big type. Outlined at rest, fills orange on hover — the closing beat. */}
      <a
        href={`mailto:${PROFILE.email}`}
        aria-label={`Email ${PROFILE.name}`}
        className="outline-type block select-none px-5 text-center font-extrabold leading-[0.85] tracking-[-0.06em] sm:px-6"
        style={{ fontSize: 'clamp(64px, 17.5vw, 260px)' }}
      >
        LET&apos;S TALK
      </a>

      <div className="mx-auto w-full max-w-shell px-5 pb-28 pt-8 sm:px-6 md:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 font-mono text-[10px] tracking-[0.1em] text-faint">
          <span>© {new Date().getFullYear()} {PROFILE.name.toUpperCase()}</span>
          <div className="flex gap-5">
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="u-draw hover:text-brand">
              LINKEDIN
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="u-draw hover:text-brand">
              GITHUB
            </a>
            <a href={PROFILE.resume} className="u-draw hover:text-brand">
              CV
            </a>
          </div>
          <span className="hidden text-faint/70 md:inline">press ` for a shell</span>
        </div>
      </div>
    </footer>
  );
}
