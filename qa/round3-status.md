# Round 3 status: done

- Design review (Impeccable, fallback path, single context): `qa/critique-round3-A.md`, 30/40 before fixes. All 10 findings
  fixed; status and the extra issues found while verifying are listed at the end of that file.
- Jury: full crawl of the first round-3 build in `.jury/localhost-3217/shots/` (home, review, unit, 404), audit in
  `audit.txt`. Final build re-shot in `final-home/`, `final-review/` (report only), `final-unit/`, audit in `audit-final.txt`.
  Score card: `.jury/localhost-3217/scorecard.md` (a self-score, not independent).
- Checks on the final production build: `node qa/round3.mjs <url>` (Try first, drill focus, print, 404, phone overflow),
  `node qa/run.mjs <url>` (screenshots at 375/768/1440, hover, view transitions, fps normal/4x/20x, touch, reduced motion),
  `node qa/axe.mjs` (6 pages), `node qa/cls.mjs <url>` (throttled phone layout shifts), `node qa/narrow.mjs` (320 px equations),
  `node qa/hero-frames.mjs [--throttle]` (hero still-to-live swap frames).
- Re-capture after any colour or scene change: `node qa/run.mjs <url> --still` (writes `public/hero-still.jpg` and
  `public/hero-still-sq.jpg`) and `node qa/round3.mjs <url> --og` (writes `public/og.png`).

## Last pass (2026-12-15, afternoon)
- Hero: late-start fallback (4 s), floor shadows fade in, materials compiled up front, software WebGL keeps the still.
  Files: src/components/hero/HeroStage.tsx, src/components/hero/PhysicsScene.tsx, src/lib/capabilities.ts.
- Hovers: .btn-ghost inverts, .btn-quiet lifts 1 px, .hero-drop entrance fill fixed (src/app/globals.css).
- Unit heading number on its own line under 480 px; Source Serif trimmed to regular (CLS 0.002 or less everywhere).
- Scripts: qa/software-gl.mjs, qa/phone-hero-timeline2.mjs, qa/phone-hero-timeline3.mjs, qa/phone-hero-late.mjs.
- Hero objects: src/components/hero/labKit.ts (new), PhysicsScene.tsx (specs, colliders, settle assist, tier
  switch-off), HeroStage.tsx (error boundary). Stills and og.png re-captured; sphere versions kept in qa/out/*-spheres.*.
  Scripts: qa/hero-look.mjs, qa/hero-restless.mjs, qa/tier4-timing.mjs.
- Section layouts: units/[slug]/page.tsx (glossary, stacked heads, trap list), review/page.tsx (centred drill, exam-day
  strip), globals.css (stack-section, stack-head, glossary, trap-list, drill-stage, method-strip, math-glue),
  Tex.tsx (punctuation kept with short inline math). Checks: round3, axe 0, run.mjs overflow 0, punct-wrap 0.
- Content: reworded the two practice questions that repeated a worked example's sentence (circular motion: "How strongly
  does gravity pull each one toward the other?"; work and energy: "How much work does it take to lift it 0.5 m onto a
  rack?"). Numbers, work and answers unchanged. Audit 0 FAIL, 3 WARN (shared given values only).
- Progress: src/lib/progress.ts (store), src/components/Progress.tsx (tracker, read mark, card ticks, resume line),
  wired into home, unit and review pages; UnitCard counts accept a node. Test: qa/progress.mjs.
  Backups of edited files in qa/out/before-progress/ (*.bak).
- Drawings for worked examples: src/components/ExampleFigure.tsx (new; 39 setup drawings, none for the four pure
  arithmetic examples in unit 00), WorkedExample.tsx (figure in the header), globals.css (.example-fig: beside the
  prompt from 1000 px, under it below, full card width under 600 px; no page break inside in print). UnitFigure.tsx
  now exports its line styles and rounds arrowhead points. Drawings show givens only; every unknown is in marker yellow.
  Checks: qa/figure-check.mjs (frame, label overlap, image names), qa/figure-sheets.mjs (contact sheets per unit in
  qa/out/figs/), qa/figure-layout.mjs (placement at 8 widths), qa/figure-weight.mjs (+2.4 to +6.0 KB gzip per unit page).
- Hero linked to the units: src/components/hero/kitUnits.ts (new; piece kind to unit: ruler 00, steel balls 02, block
  and masses 03, bobs and springs 05, carts 06; units 01 and 04 have no piece). PhysicsScene.tsx: a resting mouse
  (180 ms, under 6 px of travel) stops pushing, picks the piece under it, outlines it in marker yellow (back faces pushed
  out along normals; thicker on the phone frame) and keeps it named until the mouse moves; a click opens that unit;
  nearby pieces are slowed while it rests. A tap names the piece and shows a link to its unit; a tap on the floor
  clears it. HeroStage.tsx: cursor tag ("06 Momentum"), tap link, and a key under the stage with all five units for
  keyboard, screen readers and the still image (hovering or focusing an entry outlines its pieces). Cursor.tsx: "tag"
  mode (label hung beside the ring) and a "cursor:refresh" event. Test: qa/hero-links.mjs. Backups in
  qa/out/before-hero-links/. Checks: axe 0 on 6 pages, home phone CLS 0.000, fps 238.5 / 222.9 at 4x; at 20x the tier
  steps come about 0.3 to 1.2 s later than before (still 1 then 2 by 16 s); tier-4, software-GL and late-phone
  fallbacks unchanged; round3 unchanged; og.png re-captured.
- Drawings for the final review's six mixed problems: ExampleFigure.tsx ("mixed-…" entries: the ball dropped twice, the
  braking car, the ball kicked off a ledge, the car on a flat curve, the skaters who join, the elevator motor), review.ts
  (a `fig` id per problem), WorkedExample.tsx (PracticeItem takes `fig`; drawing beside the question once the card is
  600 px wide, by a container query, under it before that), globals.css (.practice-body, .practice-head), review page
  (unit tags now read "Unit 02", "Units 00, 05 and 06", numbers sorted). Givens only; every unknown in marker yellow. Checks:
  qa/review-figs.mjs (frame, overlap, names; placement at 8 widths: beside at 1440/1280/768, under at 1100 to 600,
  full width at 375; overflow 0), axe 0 on 6 pages, review phone CLS 0.001, print shows every drawing (no break
  inside), weight +6.6 KB gzip on the review page (qa/figure-weight.mjs --review). Backups in qa/out/before-review-figs/.
- Tray pieces for units 01 and 04 (after the review drawings): labKit.ts adds a stopwatch (graphite case, a dial on both
  faces with 12 ticks and a hand, crown, start button, bow and side button) and a puck on a string (ink puck, cord to a
  finger loop), each one merged mesh. PhysicsScene.tsx: colliders for both (cylinder plus a cuboid for the bow; cylinder
  plus two cuboids for cord and loop, with CCD on the puck); SEQUENCE index 7 is now the stopwatch and 9 the puck, so
  the phone's 12 still hold all nine kinds. Both are "featured" like the yellow pieces: they drop after the rest and
  before the yellow ones, fall to the front of the tray in their own lane (LANES, wide and narrow trays), and stay on
  at every quality tier. kitUnits.ts: 01 Motion (stopwatch) and 04 Circular motion (puck on a string); the legend is
  seven links. Checks: qa/new-pieces.mjs (3 drops each on desktop and phone: settled in 7.1 s and 5.9-7.1 s, no
  errors, both pieces in view and outlined from the legend), qa/hero-links.mjs (7 links, 44 px on phones, every
  earlier check passes), axe 0 on 6 pages, home phone CLS 0.000, fps 238.6 / 222.5 at 4x, 20x tier steps at 8.5 s and
  12.9 s (8.0 and 12.2 before), tier 4, software GL, late phone, swap frames and round3 unchanged. Stills and og.png
  re-captured. Backups in qa/out/before-new-pieces/.
- Live examples (after the tray pieces): one worked example per unit takes another value: 00 mph-to-ms (speed,
  25-65 mi/h), 01 stopping (v_i 10-34 m/s), 02 thrown-up (v_i 10-30 m/s), 03 fbd-accel (friction 10-70 N; at 70 N
  the forces balance and the drawing drops its arrow), 04 car-curve (v 10-30 m/s), 05 coaster (h 5-80 m), 06
  railcars (1-4 cars at rest). src/content/live.ts builds the prompt, givens, equation, work, answer and note for a
  value; qa/live-check.ts checks that each, at the value it is written for, equals units.ts exactly. WorkedExample
  renders each changing part once per value (`.live-var`, unchanged parts once) and a "Try it" step with a radio
  group of pills; CSS `:has()` shows the checked value's version, so it works with no JavaScript. LiveAnnounce (client)
  says the new answer politely (only "redone" while Try first hides the work) and marks changed lines for a moment
  (not with reduced motion). Six drawings take the value (ExampleFigure `v`). Pills hide in print. Tex.tsx now keeps
  a number and its unit together in prose (no-break space). tsconfig excludes qa/. Checks: qa/live-examples.mjs
  (every value of all 7 on desktop and phone: one version per part, drawing and prompt follow, spoken answer,
  ArrowLeft, focus ring, hover, 44 px pills on phones, Try first, reduced motion, no JS; no problems, no errors),
  qa/live-axe.mjs (axe 0 on all 7 with another value picked), axe 0 on 6 pages, CLS 0.002 or less on home, units and
  review, print (pills hidden, one version per part, 0 invisible; round3's check now ignores unrendered elements),
  figure-check 62 drawings clear, progress unchanged. Weight (qa/page-weight.mjs, built with and without): +3.9 to
  +7.0 KB gz per unit page (9-15%), raw HTML +92 to +161 KB, no added script. Backups in qa/out/before-live/.
- Review gap (after the live examples): a mixed problem's "Show solution" button now sits in the question's column,
  under the question and beside the drawing (WorkedExample PracticeItem: the Disclosure moves inside .practice-head
  with class practice-disc; Disclosure takes a className). At 600 px of card and up, .practice-head is a grid with
  rows `auto 1fr`: the question in row 1, the button in row 2, the drawing across both, the opened solution in row 3
  across the card. Narrower, the order is unchanged (question, drawing, button). Checks: qa/review-gap.mjs (7 widths:
  beside, the button is 16 px under the question, up to about 70 px before; every opened solution starts 16 px under
  the drawing and spans the card; no overflow), qa/review-figs.mjs unchanged (placement at 8 widths, 0 problems),
  review CLS 0.001, axe 0, print shows every solution under its drawing with the buttons hidden. Backups in
  qa/out/before-review-gap/.
- Slim drawings (after the review gap): labels and lines take classes instead of repeated attributes. UnitFigure's
  ink/faint/label/labelMuted now spread a className (.ink, .fnt, .lb, .lm) plus only the width and dash; both drawing
  svgs carry .dwg, which sets the labels' font, 12 px and weight 520 by inheritance; Tx (ExampleFigure) uses .tm/.te
  for anchors, .sb/.sp for scripts (font-size round(nearest, .72em, .1px), the old rounded attribute), drops the
  wrapper <g> and the plain <tspan>s. The one label that sets its own fill and weight (UnitFigure's equation list)
  no longer takes a class. Proof: qa/fig-snapshot.mjs before/after (84 drawings, 1706 painted elements, 401 labels:
  same computed paint, type and text boxes; 61 pictures equal, the one 374 px max-1 difference also shows between two
  runs of the old build). Weight: unit pages -0.6 to -1.8 KB gzip (avg -0.9), raw -8 to -27 KB (avg -19); review
  34.7 -> 34.2 KB gzip; CSS +0.85 KB raw, once. Far less than the card's "a third": gzip had already folded the
  repeated attributes. Checks: figure-check, live-examples, live-axe, axe, CLS, round3 print, review-gap all clean.
  Backups in qa/out/before-slim/.
