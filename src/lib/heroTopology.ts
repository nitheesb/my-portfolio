import { HERO_FRAG } from './heroShader';

/**
 * Hero topology background — raw WebGL1, one full-screen triangle, one shader.
 * No libraries.
 *
 * Desktop animates: pointer illumination, a mesh that bends toward the cursor,
 * scroll parallax, and a slow autonomous orbit when there is no input at all —
 * so the piece is complete at rest and interaction only enhances it.
 *
 * Touch devices get a single static frame. See `staticOnly` below.
 *
 * Budget: DPR capped at 2 desktop / 1.5 mobile, a hard pixel ceiling, an adaptive
 * one-way resolution drop when frames are missed, and the loop parked when the
 * hero is off-screen or the tab is hidden.
 */

/**
 * A running background. Theme and calm changes are pushed in through these,
 * never by tearing the instance down: a canvas can hold only one WebGL context,
 * so losing it and re-initialising on the same node hands the rebuild a dead
 * context and the shader silently fails to compile.
 */
export type HeroInstance = {
  destroy: () => void;
  /** Re-read the palette from the CSS custom properties and repaint. */
  setPalette: () => void;
  /** Pause to a single frame (true) or resume the loop (false). */
  setCalm: (calm: boolean) => void;
};

const NOOP: HeroInstance = { destroy() {}, setPalette() {}, setCalm() {} };

export type HeroHandles = {
  hero: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Headline element — its rect drives the text safe zone and gets the parallax. */
  headline: HTMLElement | null;
  /** True when motion should be off (OS setting or the site's boring mode). */
  calm: boolean;
  /** Called if WebGL is unavailable or the context is lost, so React can show the CSS fallback. */
  onFallback: () => void;
};

const KNOBS = {
  speed: 1, //        0.3–2   global time scale (drift, packets, contours)
  density: 1, //      0.6–1.6 node/contour density
  intensity: 1, //    0.5–1.5 orange opacity of every accent layer
  parallax: 1, //     0–2     pointer / tilt parallax
  cursor: 1, //       0–2     cursor illumination + mesh attraction
  renderScale: 0.85, //0.5–1  internal resolution vs CSS px × DPR
  maxDpr: 2, //       devicePixelRatio cap
  maxPixels: 1.7e6, //fill-rate ceiling
  adaptive: true, //  drop resolution if frames are being missed
  lowPower: true, //  ask for the integrated GPU on dual-GPU laptops
};

export function initHeroTopology({
  hero,
  canvas,
  headline,
  calm,
  onFallback,
}: HeroHandles): HeroInstance {
  const k = { ...KNOBS };
  let calmNow = calm;
  const hover = matchMedia('(hover: hover)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;

  /*
   * Phones get the composition, not the animation.
   *
   * One frame is rendered and the loop never starts: no rAF, no watchdog timer,
   * no touch or gyro listeners, no scroll parallax. The GPU does a single draw
   * at mount and then goes idle for the rest of the visit, which is the right
   * trade on a battery — a continuously animating background is the most
   * expensive thing a phone can be asked to do for pure decoration.
   */
  const staticOnly = coarse;

  // Mobile profile: same composition, fewer pixels. Tuned here, not in the shader.
  if (coarse) {
    k.renderScale = 0.8;
    k.maxPixels = 0.6e6;
    k.density = 0.92;
    k.maxDpr = 1.5;
    // Portrait puts a tall copy block over the mesh, and the shader's safe zone
    // only protects the headline rect. Step the accents back so the proof line
    // and lede stay comfortably legible.
    k.intensity = 0.72;
  }

  let gl: WebGLRenderingContext | null = null;
  try {
    const opts: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: k.lowPower ? 'low-power' : 'default',
    };
    gl = (canvas.getContext('webgl', opts) ||
      canvas.getContext('experimental-webgl', opts)) as WebGLRenderingContext | null;
  } catch {
    gl = null;
  }
  if (!gl) {
    onFallback();
    return NOOP;
  }
  const g = gl;

  const ext = g.getExtension('OES_standard_derivatives');
  const compile = (type: number, source: string) => {
    const s = g.createShader(type);
    if (!s) return null;
    g.shaderSource(s, source);
    g.compileShader(s);
    return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : null;
  };

  const vs = compile(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
  const fs = compile(
    g.FRAGMENT_SHADER,
    (ext ? '#extension GL_OES_standard_derivatives : enable\n' : '#define NODERIV\n') + HERO_FRAG,
  );
  if (!vs || !fs) {
    onFallback();
    return NOOP;
  }

  const prog = g.createProgram();
  if (!prog) {
    onFallback();
    return NOOP;
  }
  g.attachShader(prog, vs);
  g.attachShader(prog, fs);
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
    onFallback();
    return NOOP;
  }
  g.useProgram(prog);

  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const loc = g.getAttribLocation(prog, 'a');
  g.enableVertexAttribArray(loc);
  g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);

  const U: Record<string, WebGLUniformLocation | null> = {};
  'u_res u_pix u_t u_ptr u_scr u_safe u_in u_glow u_k PAPER WASH LIGHT PRIM DEEP'
    .split(' ')
    .forEach((n) => (U[n] = g.getUniformLocation(prog, n)));
  g.uniform4f(U.u_k, k.speed, k.density, k.intensity, k.parallax);

  /*
   * Palette from the CSS custom properties, so the background follows the
   * theme instead of always painting on light paper. The tokens are stored as
   * space-separated 0-255 channel triplets ("13 12 15") because Tailwind needs
   * that form for its <alpha-value> syntax.
   */
  function applyPalette() {
    const css = getComputedStyle(document.documentElement);
    const rgb = (name: string, fallback: [number, number, number]) => {
      const parts = css.getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
      return parts.length === 3 && parts.every((n) => Number.isFinite(n))
        ? (parts.map((n) => n / 255) as [number, number, number])
        : fallback;
    };
    g.uniform3fv(U.PAPER, rgb('--paper', [0.992, 0.988, 0.984]));
    g.uniform3fv(U.WASH, rgb('--wash', [1, 0.914, 0.863]));
    g.uniform3fv(U.LIGHT, rgb('--brand-light', [1, 0.635, 0.302]));
    g.uniform3fv(U.PRIM, rgb('--brand', [1, 0.416, 0.102]));
    g.uniform3fv(U.DEEP, rgb('--brand-deep', [0.761, 0.322, 0.102]));
  }
  applyPalette();

  // Hero space: origin at centre, short edge = 1 unit, y up.
  let W = 1,
    H = 1,
    M = 1,
    ex = 1,
    ey = 1,
    adapt = 1,
    t = 0,
    t0 = 0,
    last = 0,
    lastFrame = 0,
    scr = 0,
    inT = 0,
    running = false,
    visible = true,
    raf = 0,
    lost = false,
    glowT = 0,
    slow = 0,
    frames = 0,
    wd = 0;

  const ptr = [0, 0];
  const tgt = [0, 0];
  let hasPtr = false;
  let tilt: [number, number] | null = null;

  const ease = (x: number) => {
    const i = 1 - x;
    return 1 - i * i * i;
  };
  const setTgt = (x: number, y: number) => {
    tgt[0] = (x - W / 2) / M;
    tgt[1] = -(y - H / 2) / M;
  };

  function safe() {
    if (!headline) return;
    const r = headline.getBoundingClientRect();
    const h = hero.getBoundingClientRect();
    const cx = (r.left + r.width / 2 - h.left - W / 2) / M;
    const cy = -(r.top + r.height / 2 - h.top - H / 2) / M + scr * 0.18 * (H / M);
    g.uniform4f(U.u_safe, cx, cy, r.width / (2 * M) + 0.12, r.height / (2 * M) + 0.12);
  }

  function resize() {
    const r = hero.getBoundingClientRect();
    W = r.width || 1;
    H = r.height || 1;
    M = Math.min(W, H);
    ex = W / M / 2;
    ey = H / M / 2;

    const dpr = Math.min(devicePixelRatio || 1, k.maxDpr);
    let s = k.renderScale * adapt;
    const px = W * H * dpr * dpr * s * s;
    if (px > k.maxPixels) s *= Math.sqrt(k.maxPixels / px);

    canvas.width = Math.max(1, Math.round(W * dpr * s));
    canvas.height = Math.max(1, Math.round(H * dpr * s));
    g.viewport(0, 0, canvas.width, canvas.height);
    g.uniform2f(U.u_res, canvas.width, canvas.height);
    g.uniform1f(U.u_pix, 1 / M);
    safe();
    if (!running) draw(0);
  }

  function draw(dt: number) {
    if (lost) return;
    const smooth = 1 - Math.exp(-dt * 5);
    let target = 0.6;

    if (hasPtr) {
      target = 1;
    } else if (tilt) {
      tgt[0] = tilt[0] * 0.8 * ex;
      tgt[1] = tilt[1] * 0.8 * ey;
      target = 0.85;
    } else {
      // No input at all: a slow autonomous orbit, so the piece is never inert.
      const a = t * 0.13;
      tgt[0] = Math.sin(a) * 0.64 * ex;
      tgt[1] = Math.cos(a * 0.8) * 0.4 * ey;
    }

    ptr[0] += (tgt[0] - ptr[0]) * smooth;
    ptr[1] += (tgt[1] - ptr[1]) * smooth;
    glowT += (target - glowT) * smooth;

    g.uniform1f(U.u_t, t);
    g.uniform2f(U.u_ptr, ptr[0], ptr[1]);
    g.uniform1f(U.u_scr, scr * (H / M));
    g.uniform1f(U.u_in, ease(inT));
    g.uniform1f(U.u_glow, glowT * k.cursor);
    g.drawArrays(g.TRIANGLES, 0, 3);

    if (headline) {
      headline.style.transform = `translate3d(0,${(scr * H * 0.18).toFixed(1)}px,0)`;
    }
  }

  function tick(now: number) {
    let dt = last ? (now - last) / 1000 : 0;
    last = now;
    lastFrame = now;
    // A gap over 250ms is a resume or a throttle, not a dropped frame.
    if (dt > 0.024 && dt < 0.25) slow++;
    dt = Math.min(dt, 0.05);

    if (k.adaptive && ++frames >= 90) {
      if (slow >= 14 && adapt > 0.5) {
        adapt *= 0.8;
        resize();
      }
      slow = 0;
      frames = 0;
    }

    t += dt * k.speed;
    // Entrance runs on the wall clock, not on rAF deltas: a page that loaded
    // hidden or throttled presents the FINISHED composition on its first real
    // frame rather than a half-drawn one.
    inT = Math.min(1, (now - t0) / 1300);
    draw(dt);
  }

  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    tick(now);
  }

  function start() {
    if (running || lost || !visible || document.hidden || calmNow || staticOnly) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }
  /** One settled frame, no loop — reduced motion, boring mode, and all phones. */
  function still() {
    t = 8.5;
    inT = 1;
    ptr[0] = 0.55 * ex;
    ptr[1] = 0.12 * ey;
    glowT = 0.6;
    draw(0);
  }

  /*
   * Watchdog. Occluded windows and embedded webviews can stop firing rAF while
   * visibilityState still reports "visible", which would leave the hero frozen
   * mid-entrance. If no frame has landed for 350ms while we believe we are
   * running, draw one from a timer, and nudge the container's layer tree about
   * once a second so the compositor actually presents it. Silent whenever rAF
   * is healthy.
   */
  // Created whenever a loop is possible at all; it only acts while `running`,
  // so it is inert in boring mode and costs one cheap check every 250ms.
  const watchdog =
    staticOnly
      ? 0
      : window.setInterval(() => {
          if (running && !document.hidden && performance.now() - lastFrame > 350) {
            tick(performance.now());
            if (++wd % 4 === 0) hero.style.opacity = hero.style.opacity ? '' : '0.999';
          }
        }, 250);

  /* ── Input ─────────────────────────────────────────────── */

  const onPointerMove = (e: PointerEvent) => {
    const r = hero.getBoundingClientRect();
    setTgt(e.clientX - r.left, e.clientY - r.top);
    hasPtr = true;
  };
  const onPointerLeave = () => {
    hasPtr = false;
  };
  const onTouch = (e: TouchEvent) => {
    const c = e.touches[0];
    if (!c) return;
    const r = hero.getBoundingClientRect();
    setTgt(c.clientX - r.left, c.clientY - r.top);
    hasPtr = true;
  };
  const onTouchEnd = () => {
    hasPtr = false;
  };

  let base: number | null = null;
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    if (base == null) base = e.beta;
    const landscape = Math.abs((window as { orientation?: number }).orientation || 0) === 90;
    let gx = e.gamma;
    let gy = e.beta - base;
    if (landscape) {
      gx = e.beta - base;
      gy = -e.gamma;
    }
    tilt = [
      Math.max(-1, Math.min(1, gx / 28)),
      Math.max(-1, Math.min(1, -gy / 28)),
    ];
  };

  if (hover) {
    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave);
  }
  // Touch-drag and gyro exist only to steer a running loop. With the frame
  // frozen there is nothing for them to move, so they are never attached.
  if (!staticOnly && (coarse || !hover)) {
    // Passive, so page scroll keeps working while the finger steers the cluster.
    hero.addEventListener('touchstart', onTouch, { passive: true });
    hero.addEventListener('touchmove', onTouch, { passive: true });
    hero.addEventListener('touchend', onTouchEnd);
    hero.addEventListener('touchcancel', onTouchEnd);

    // Gyro only where it needs no permission prompt (Android). iOS is never
    // asked — the dialog costs more trust than the effect earns.
    const DOE = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: unknown })
      | undefined;
    if (DOE && typeof DOE.requestPermission !== 'function') {
      addEventListener('deviceorientation', onTilt);
    }
  }

  const onScroll = () => {
    scr = Math.max(0, Math.min(1.5, -hero.getBoundingClientRect().top / H));
  };
  const onVisibility = () => (document.hidden ? stop() : start());

  // Scroll only feeds parallax, and visibility only starts/stops the loop.
  // Neither does anything once the frame is frozen. Resize still matters:
  // rotating the phone must re-render the static frame at the new size.
  if (!staticOnly) {
    addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
  }
  addEventListener('resize', resize);

  // Re-measure the safe zone once webfonts land, or the headline rect is wrong.
  document.fonts?.ready.then(() => {
    safe();
    if (!running) draw(0);
  });

  // Parks the loop when the hero scrolls away. Pointless with no loop to park.
  const io =
    !staticOnly && 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
          if (visible) start();
          else stop();
        })
      : null;
  io?.observe(hero);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    stop();
    onFallback();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  t0 = performance.now();
  resize();
  if (calmNow || staticOnly) still();
  else start();

  const destroy = () => {
    stop();
    clearInterval(watchdog);
    io?.disconnect();
    hero.removeEventListener('pointermove', onPointerMove);
    hero.removeEventListener('pointerleave', onPointerLeave);
    hero.removeEventListener('touchstart', onTouch);
    hero.removeEventListener('touchmove', onTouch);
    hero.removeEventListener('touchend', onTouchEnd);
    hero.removeEventListener('touchcancel', onTouchEnd);
    removeEventListener('deviceorientation', onTilt);
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    hero.style.opacity = '';
    g.deleteBuffer(buf);
    g.deleteProgram(prog);
    g.deleteShader(vs);
    g.deleteShader(fs);
    // Only on real unmount — the canvas node is leaving the DOM with us.
    g.getExtension('WEBGL_lose_context')?.loseContext();
  };

  return {
    destroy,
    setPalette() {
      if (lost) return;
      applyPalette();
      if (!running) draw(0);
    },
    setCalm(next) {
      if (lost) return;
      calmNow = next;
      if (next) {
        // Pause where it is rather than jumping to the canned still frame —
        // the visitor just pressed a button and should not see the mesh leap.
        stop();
        draw(0);
      } else {
        start();
      }
    },
  };
}
