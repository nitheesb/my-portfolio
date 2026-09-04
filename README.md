# nithees.vercel.app

Personal site for **Nithees Balaji Mohan** — Senior DevOps Engineer, Bangkok.

Vite + React + TypeScript + Tailwind. No animation library, no 3D library, no
charting library: 66 kB of gzipped JS, most of which is React itself.

## Run locally

```bash
npm install
npm run dev
```

`npm run build` runs `tsc --noEmit` before `vite build`, so a type error fails
the build rather than shipping.

## Layout

```
src/
  data/content.ts        every word on the site, and the career data
  lib/
    heroTopology.ts      the hero's WebGL engine
    heroShader.ts        its fragment shader
    hooks.ts             reduced-motion, in-view, count-up, zoned clock
    motion.tsx           PROD_MODE=boring — the site-wide motion kill switch
    theme.ts             light/dark
    github.ts            live GitHub fetch (currently unused; see below)
  components/            one file per section
```

`src/data/content.ts` is the single source of truth. Change a number there and
it updates the hero, the ledger, the case studies and the terminal at once.

## Things worth knowing before editing

- **Years of experience is computed** from `PROFILE.careerStart`, so "10 yrs"
  never goes stale. Don't hardcode it.
- **`prefers-reduced-motion` is honoured everywhere**, and the `PROD_MODE=boring`
  toggle in the nav feeds the same flag. One switch, `html.calm`, turns off the
  shader, the cursor trail, the reveals and the tilt.
- **The hero background falls back to CSS** if WebGL is unavailable or the
  context is lost. It is never a blank hero.
- **Reveal-on-scroll has a 1.2s failsafe.** Content that stays invisible until an
  IntersectionObserver fires is a bad bet; if the callback never lands, it
  reveals anyway.
- **The cursor particle trail is deliberate** and desktop-only. It is the one
  piece of the original site that was kept.
- **Photos** live in `public/photos/` as 1000×1250 JPEG + WebP pairs, served
  through `<picture>`. Add a new one to `PHOTOS` in `content.ts`.

## Unfinished

`src/data/content.ts` has a `CREDENTIALS` list whose values are all `null` —
certifications, team size led, cloud spend managed, work authorisation,
languages, and a concrete Gen-AI example. The block renders nothing until they
are filled in, by design. A DevOps hiring manager looks for every one of them.

There is also a `NEEDS_CONFIRM` note on the Rabbit Care case study about whether
the GKE migration ran with zero downtime. If it did, it belongs on the page.

`src/lib/github.ts` fetches live repo data and is currently not mounted — it is
there for a "recent work" section if one gets added.
