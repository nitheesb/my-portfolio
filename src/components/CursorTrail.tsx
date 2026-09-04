import { useEffect, useRef } from 'react';

/**
 * The original cursor trail, kept as-is: orange sparks emitted on movement,
 * with gravity, friction and a life-based fade.
 *
 * Three things fixed versus the first version:
 *  - ctx.scale() was re-applied on every resize without resetting the
 *    transform, so the scale compounded and particles drifted off-cursor
 *    after a couple of window resizes. Now uses setTransform().
 *  - devicePixelRatio is capped at 2. Phones and 4K panels report 3+, which
 *    quadrupled the fill cost for no visible gain.
 *  - The RAF loop now parks on tab blur and under prefers-reduced-motion,
 *    instead of burning a core in a background tab.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

const PRIMARY = { r: 255, g: 106, b: 26 }; // #FF6A1A
const MAX_PARTICLES = 100;

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // No pointer, or the OS asked for calm: never mount the loop at all.
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const mouse = { x: 0, y: 0, prevX: 0, prevY: 0 };
    const particles: Particle[] = [];
    let hasMoved = false;
    let raf = 0;
    let running = true;

    const setupCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      // setTransform, not scale — scale multiplies into whatever is already there.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!hasMoved) {
        mouse.x = mouse.prevX = w / 2;
        mouse.y = mouse.prevY = h / 2;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      hasMoved = true;
      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      const dx = mouse.x - mouse.prevX;
      const dy = mouse.y - mouse.prevY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const count = Math.min(Math.floor(distance / 8), 2);

      for (let i = 0; i < count; i++) {
        particles.push({
          x: mouse.x + (Math.random() - 0.5) * 10,
          y: mouse.y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 1,
          maxLife: 60 + Math.random() * 40,
          size: 2 + Math.random() * 3,
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        p.vy += 0.05; // gravity
        p.vx *= 0.98; // friction
        p.vy *= 0.98;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const lifeRatio = 1 - p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * lifeRatio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${PRIMARY.r}, ${PRIMARY.g}, ${PRIMARY.b}, ${lifeRatio * 0.8})`;
        ctx.fill();
      }

      if (particles.length > MAX_PARTICLES) {
        particles.splice(0, particles.length - MAX_PARTICLES);
      }

      if (running) raf = requestAnimationFrame(animate);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
        particles.length = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(animate);
      }
    };

    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(animate);

    return () => {
      running = false;
      window.removeEventListener('resize', setupCanvas);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] hidden md:block"
    />
  );
}
