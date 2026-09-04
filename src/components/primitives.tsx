import { useState, type ReactNode, type CSSProperties } from 'react';
import { useInView, useCountUp, useReducedMotion } from '../lib/hooks';

/**
 * Reveal-on-scroll wrapper. Plain CSS transitions rather than a motion library —
 * this is the single most-used animation on the page, and doing it here keeps
 * framer-motion out of the bundle entirely.
 */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const style: CSSProperties = reduced
    ? {}
    : {
        opacity: seen ? 1 : 0,
        transform: seen ? 'none' : `translate3d(0, ${y}px, 0)`,
        transition: `opacity .7s cubic-bezier(.2,1,.3,1) ${delay}s, transform .7s cubic-bezier(.2,1,.3,1) ${delay}s`,
        willChange: seen ? 'auto' : 'opacity, transform',
      };
  return (
    <div ref={ref} style={style} className={className}>
      {children}
    </div>
  );
}

/** Section eyebrow: mono label + hairline rule. */
export function Eyebrow({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-8 flex items-baseline justify-between gap-4 border-t border-line pt-3">
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-brand">
        {children}
      </span>
      {right && (
        <span className="font-mono text-[10px] tracking-[0.14em] text-muted">{right}</span>
      )}
    </div>
  );
}

/** Number that counts up when scrolled into view. */
export function CountUp({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const { ref, value: shown } = useCountUp(value, decimals);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {shown.toFixed(decimals)}
      {suffix && <span className="text-[0.45em] font-medium text-muted">{suffix}</span>}
    </span>
  );
}

/**
 * Tiny inline sparkline. Pure SVG, no charting library.
 * The line draws itself on first reveal (stroke-dashoffset), then the area
 * fades in underneath it.
 */
export function Sparkline({ points, className = '' }: { points: number[]; className?: string }) {
  const { ref, seen } = useInView<SVGSVGElement>(0.6);
  const w = 120;
  const h = 32;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${((1 - p) * (h - 4) + 2).toFixed(1)}`)
    .join(' ');
  const area = `${path} L${w},${h} L0,${h} Z`;
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`spark-draw h-8 w-full ${seen ? 'on' : ''} ${className}`}
    >
      <path d={area} className="area fill-brand/10" />
      <path d={path} className="line fill-none stroke-brand" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Status dot with a breathing ring. */
export function Pulse({ tone = 'brand' }: { tone?: 'ok' | 'brand' }) {
  return (
    <span
      className={`pulse inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
        tone === 'ok' ? 'bg-ok' : 'bg-brand'
      }`}
      aria-hidden="true"
    />
  );
}

/** Copy-to-clipboard control with inline confirmation. */
export function CopyEmail({ email, className = '' }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          // Clipboard blocked (insecure context, permissions). The mailto link
          // next to this button still works, so fail quietly.
        }
      }}
      aria-label={copied ? 'Email address copied' : `Copy ${email} to clipboard`}
    >
      {copied ? 'Copied ✓' : 'Copy email'}
    </button>
  );
}
