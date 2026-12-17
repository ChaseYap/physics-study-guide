# Physics Study Guide

A study guide for a first-semester physics final. It assumes the equations and
conversions are given on the formula sheet and spends its time on using them:
worked examples with every step shown, quick checks, common traps and practice
problems for each unit, then a final review of mixed problems.

Live site: https://physics-study-guide.netlify.app

| Unit | Topic |
|---|---|
| 00 | Tools of physics |
| 01 | Describing motion |
| 02 | Falling objects and projectiles |
| 03 | Newton's laws |
| 04 | Circular motion and gravity |
| 05 | Work, energy and power |
| 06 | Momentum and impulse |

One worked example in each unit is live: pick another value and the drawing,
working and answer follow. The home page opens on a small physics scene of the
lab kit from the units' own diagrams.

Built from the class slides and *Physics of Everyday Phenomena* (Griffith,
chapters 0 to 7). The worked examples and problems are written for this guide;
your teacher's formula sheet is the final word on notation.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static build in out/
npx serve out      # or any static file server, to look at the build
```

## Where things are

- `src/content/units.ts`: every unit's key ideas, worked examples, checks, traps and practice
- `src/content/review.ts`: the final review
- `src/content/live.ts`: the live examples and the values they take
- `src/components/ExampleFigure.tsx`, `UnitFigure.tsx`: the drawings, as code
- `src/components/hero/`: the home page physics scene (React Three Fiber and Rapier)
- `src/brand.ts`: the site's name, description and URL

Stack: Next.js 16, React 19, Tailwind CSS 4, KaTeX (math rendered at build
time), Motion, Lenis, React Three Fiber and Rapier.

## Checks

`qa/` holds Playwright scripts that run against the static build served on
port 3217 (`npm run build`, then any static server on `out/`), for example
`node qa/axe.mjs` (accessibility) or `node qa/live-examples.mjs`. They use
Microsoft Edge through Playwright's `msedge` channel.

## Deploy

Every push to `main` publishes the same static build in two places:

- Netlify, at the root: https://physics-study-guide.netlify.app (`netlify.toml`)
- GitHub Pages, under the repo name: https://chaseyap.github.io/physics-study-guide
  (`.github/workflows/nextjs.yml`, which sets `PAGES_BASE_PATH`)
