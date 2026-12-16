# Round 3, Assessment A (design review), written before any measured evidence

Mode: Read (a study guide; the home page is its front door). Personas: Jordan (first-timer), Sam (keyboard / screen reader), Casey (phone).

## Design specificity
Mostly authored for this product. The ruled Given → Find → Equation → Work → Answer card, the highlighter on the answer, the per-unit
diagrams and the green-grey "engineering paper" ground all read as a student's worked notes. The least specific element is the hero
scene: generic spheres and blocks that could front any product. It is labelled "physics" only by context.

## Heuristics (0-4)
1 Visibility of status ............ 3  drill counter/score, nav pill, tab scroll-spy; nothing remembers progress across visits
2 Match real world ................ 4  classroom language and notation throughout
3 User control .................... 3  back link, prev/next, restart; drill cannot skip or go back a question
4 Consistency ..................... 3  review card uses "→" where every other card has a number; nav differs on mobile
5 Error prevention ................ 3  one click commits a drill answer; acceptable for practice
6 Recognition over recall ......... 3  sign conventions only live on the home page; unit 02 examples rely on them
7 Flexibility / efficiency ........ 2  no way to hide worked steps to self-test; no print styles for a guide people print before exams
8 Aesthetic / minimalist .......... 3  calm and clear; hero dead band; one diagram label collides with its marks
9 Error recovery .................. 3  wrong drill answers explain why; 404 page is the unstyled framework default
10 Help ........................... 3  method steps and conventions exist but sit on the home page only
Total 30/40 (Good)

## Cognitive load
Failures: chunking (8 key ideas and 8 practice items run as single lists), progressive disclosure (worked steps always visible,
though the page tells you to cover them). 2 failures = moderate.

## Emotional journey
Peak: the hero scene. End: the drill's final score. Valley: long unit pages on a phone where work lines are cut off mid-word.

## Findings
F1 P1 H7  Unit pages, worked examples. Copy says "Cover the work and try each one first", but the work and answer are always shown,
          so the self-test the guide asks for needs a hand over the screen. Fix: a "Try it first" toggle per example that hides
          Work and Answer behind a reveal, plus one page-level switch. (/impeccable clarify + delight)
F2 P2 H7  Whole site. No print stylesheet: printing a unit would include the sticky header, tabs, cursor and collapsed solutions.
          Fix: @media print that hides chrome, expands solutions, removes shadows/backgrounds, keeps cards from splitting. (/impeccable harden)
F3 P2 H8  Unit 02 diagram: "falls 5, 20, 45..." sits on top of a dot and the drop lines. Fix: move the label clear of the marks. (/impeccable polish)
F4 P2 H4/H8 Phone, worked examples: long work lines scroll sideways with no sign there is more; text is cut mid-word.
          Fix: edge fade when a line overflows, and slightly smaller math on narrow screens. (/impeccable adapt)
F5 P2 H6  Unit pages: the sign conventions (down +, up −, g = 10) are only on the home page, yet units 01-02 depend on them.
          Fix: a compact "Conventions used here" line in the unit's "On the final" block. (/impeccable clarify)
F6 P3 H9  404: framework default page in a different visual language, no way back. Fix: branded not-found with links to units and review.
F7 P3 H4  Home grid: review card number "→" breaks the 00-06 numbering. Fix: label it "Review" in the number slot.
F8 P3 H8  Home hero at 1440: the lede floats low, leaving a dead band under the headline. Fix: align the lede/CTA column to the top
          of the stage instead of its bottom.
F9 P3 H6  Phone section tabs clip "Quick che…" with no scroll cue. Fix: right-edge fade on the tab strip.
F10 P3 H1 Drill: after answering, focus stays on the clicked choice; keyboard users must tab to "Next". Fix: move focus to the
          result/next control after an answer.

## Persona red flags
Jordan: lands on a unit, reads "cover the work", sees the answer highlighted right below the question (F1).
Sam: answering the drill leaves focus on a now-disabled choice (F10); otherwise headings, skip link and focus rings are present.
Casey: work lines cut off mid-word on a phone (F4); tab strip gives no cue it scrolls (F9).

## Status after round 3 fixes (verified on the production build, qa/round3.mjs and qa/run.mjs)
F1  Fixed. "Try first" switch above the examples; Work and Answer hide behind "Show the work and answer"; focus moves to the
    revealed work; the choice is remembered (localStorage) and survives a reload. Gate markup renders only while the switch is on.
F2  Fixed. Print hides header, tabs, cursor, 3D, buttons and the back link; all 13 hidden solutions on unit 02 print; no block
    left at zero opacity (r3-print-unit-02.pdf).
F3  Fixed. Label moved clear of the marks.
F4  Fixed. Equations scroll inside their own line; a right-edge fade marks lines with more to the right and lifts at the end.
    At 320 px: 29 overflowing lines across five units, all marked. Math is 1em under 480 px.
F5  Fixed. "Conventions used here" under "On the final" on every unit, from the same list the home page uses.
F6  Fixed. Branded 404 (status 404) with buttons to all units and the review, plus a unit list.
F7  Fixed. Drawn arrow icon in the number slot (labelled "Review" for screen readers).
F8  Fixed. Lede and buttons centred against the stage.
F9  Fixed. Tab strip fades at the right edge under 900 px.
F10 Fixed. Focus goes to "Next question" after an answer, then to the first choice of the next question, then to the score.
Craft-floor extras: example number beside the title instead of an eyebrow label; "←" and "→" glyphs replaced with drawn icons.

Found while verifying (not in the list above), also fixed:
- Phone hero: the settled still faded over the live drop, so a ghost pile showed under falling bodies. Bodies now start above
  the frame, so the fade ends before they arrive; phones get a square still so the pile is no longer cropped at the sides.
- Desktop hero: bodies at the front corners were clipped by the stage edge; the camera now fits the tray's front corners.
- Home on a throttled phone: CLS 0.136 from the headline wrapping to 2 lines in the fallback font and 3 in Archivo. Fixed
  line breaks; CLS now 0.011.
- Review drill: the four equation buttons had no accessible name (axe critical). Each now carries a spoken form
  ("v f = v i + a t"). "Show solution" / "Show answer" buttons now say which problem or check they open.
- Unit pages: key-ideas list nested two divs inside <dl> (axe serious). Fixed; axe reports 0 violations on 6 pages.
- Unit 02 on a throttled phone: CLS 0.196. The body font (Source Serif 4, preloaded with an unused italic and the
  optical-size axis, 252 KB) arrived after first paint and rewrapped the lede. Now regular only, no opsz axis: preloaded fonts
  342 KB -> 141 KB, CLS 0.000. Inline math in the three first-screen ledes sits in fixed boxes measured with KaTeX's fonts, and
  the unit number takes its own line under 480 px, so neither rewraps when fonts land. Throttled-phone CLS is 0.002 or less on
  every page checked (home, review, all seven units).
- Home on a throttled phone: Jury's m-01 caught the hero mid-swap (the old pile half faded, loose shadows on top). On slow
  4G the 3D code takes about 6 s to arrive, so the swap fell at about 9.5 s, right on Jury's capture and well after a
  visitor starts reading. Three changes:
  1. Late start: if the live scene isn't ready 4 s after the page mounts, it is taken down, the still stays and
     "Drop them again" is offered. A tap goes live in about 0.5 s; the code is cached by then. (`qa/phone-hero-late.mjs`)
  2. The floor's shadows start at zero and fade in as the bodies fall, so any half-faded frame is a clean dissolve to an
     empty floor. (`qa/phone-hero-timeline3.mjs`)
  3. Every material is compiled on the first frame, while the still covers the stage, instead of when the bodies fall
     into view. The still and canvas fades sit on the compositor (will-change).
  Also: a software WebGL renderer (SwiftShader, llvmpipe, Basic Render Driver) counts as no WebGL, so the still stays
  there (`qa/software-gl.mjs`).
- Colour-only hovers: the outline button now fills with ink, and the quiet button lifts 1 px on its own `translate`
  property. The drop button's entrance animation used fill `both`, which pinned transform and blocked the press scale;
  it now uses `backwards`.
- Cursor over ink buttons: the ink ring and dot disappeared on solid buttons (and on outline buttons, which now fill
  with ink). Over any `.btn` the cursor turns sheet-coloured and returns to ink elsewhere (`qa/hover-buttons.mjs`).
  Solid buttons also lift 1 px on hover.

## Hero: course objects (after the Jury score card)
Jury's top fix: the tray held generic spheres and blocks. It now drops the kit the unit diagrams draw:
- a marker-yellow ruler with centimetre marks (00);
- steel balls (02);
- friction blocks with eye hooks and slotted hooked masses (03);
- pendulum bobs and coil springs (05);
- dynamics carts with hubbed wheels and a plunger (06).

How it's built:
- Each piece is one merged mesh with baked vertex colours and one shared matte material, so it draws in one call.
- Colliders match each shape. Hooks and eyes are thin boxes, wheels are cylinders, and the spring is a capsule, so it lies down rather than creeping on its end.
- Desktop pieces are 1.25x, with 24 pieces; phones get 12 at 1x. The yellow pieces drop last and toward the front, so they land on top.
- A settle assist puts anything still creeping to sleep 7 s after a drop or push. The scene rests in about 7 s.

Found while testing:
- The lowest quality tier used to remove bodies from the running Rapier world. That made its WebAssembly panic and error on every frame, and the next "Drop them again" took the whole page to "This page couldn't load". Pieces are now switched off (setEnabled) and hidden, never removed.
- An error boundary and a guard in the frame loop hand any scene failure back to the still.
- `qa/tier4-timing.mjs`: 0 errors through the switch, a re-drop and the recovery.

Checks:
- Desktop fps unchanged (240; 234 at 4x, p95 4.3 ms).
- Stills and og.png re-captured.
- `qa/hero-look.mjs` captures the hero drop and settled frames by eye.

## Section layouts (Jury fix: "every section is the same split")
The unit and review pages repeated one shape: a heading on the left, content on the right. Each section now takes the shape its content suits.

Unit page, top to bottom:
- On the final: split (summary under the hero).
- Key ideas: heading above, a two-column glossary that reads down each column.
- Worked examples: heading above with the instructions and Try first switch, examples full width.
- Quick checks: sticky split on the sheet band.
- Traps: heading above, one column of larger type.
- Practice: sticky split.

Review page:
- Pick the equation: a centred stage, the one symmetric moment.
- Mixed problems: sticky split on the sheet band.
- On exam day: the five steps as one strip across the page (1100 px and up; a list below that).

Below 900 px everything stacks as before, so phones change little.

Found while checking:
- KaTeX ends a superscript with a zero-width space, so a line could break between "m/s²" and its full stop (". Your class…" in unit 02's Free fall).
- Rich now keeps short inline math (28 characters of TeX or fewer) on one line with the punctuation after it. Longer math can still break at its own operators.
- `qa/punct-wrap.mjs` covers 9 pages at 375/768/1440 with every solution open: 0 orphaned marks.

New scripts: `qa/page-sections.mjs`, `qa/punct-wrap.mjs`. Pre-change copies of the files are in `qa/out/before-layout/`.

## Progress (Jury fix: "nothing remembers where a student stopped")
Kept in this browser's localStorage under `arcwise-progress`. Nothing is sent anywhere.

What it records:
- The last page opened.
- Units opened.
- Worked examples read. An example counts once its Answer step has been at least half on screen for 1 s. Under Try first the Answer is hidden until revealed, so it counts only then.

Where it shows:
- **Home unit cards.** The counts line becomes one tick per worked example (filled when read, like ruler marks) and "2 of 5 examples read". Unopened units keep their counts.
- **Under the units heading.** "Continue unit 02, example 2", which goes to the first unread example (or to practice when all are read), plus "Clear progress", with Undo for 8 s.
  - For a new visitor the same line reads "Your place is saved as you read, on this device only."
  - Because the line is always there, nothing moves when progress loads. CLS is 0 on a throttled phone opening at the grid, with and without saved progress.
- **Unit pages.** A check beside each read example's number.

Checks (`qa/progress.mjs`):
- Reading counts; fast scrolling doesn't.
- Try first counts only after a reveal.
- Home ticks, resume landing (144 px from the top, clear of the tabs), clear, undo, undo lapsing.
- No console or hydration errors; axe 0 with progress saved.
- The link and button are 44 px tall with visible focus.
- The resume line is hidden in print.

## Follow-up: a drawing for each worked example (2026-12-15)

What changed:
- 39 of the 43 worked examples open with a small setup drawing in the unit-card line style: the cliff, the cart, the free-body box, the v–t graph. The four that are pure arithmetic (scientific notation, mi/h to m/s, lb to g, rounding) have none, because a picture would only decorate them.
- Drawings show what is given and never the answer. Every unknown is in the same marker yellow that marks answers in the solution, as an arrow, a measured length or a label.
- Each drawing is an SVG image with a sentence-long name for screen readers.

Where it sits:
- From 1000 px, beside the prompt (300 to 402 px wide).
- Below 1000 px, under the prompt (360 px).
- On a phone, the card's full width (293 px at 375), so the labels stay readable.
- It prints at full colour and never splits across a page.

Checks:
- Every drawing checked by eye against its problem (contact sheets in qa/out/figs/). Fixed on the way: overlapping labels, crossing planet arcs, the parcel on the plane's wing, friction drawn under the floor, two clipped subscripts, and highlighting that was not used for every unknown.
- `qa/figure-check.mjs`: nothing outside the frame, no overlapping labels, all 39 named.
- axe 0; CLS 0.002 or less on all seven unit pages (throttled phone); no overflow at 375 to 1440.
- Print, punctuation wrap and progress checks pass; hero fps unchanged (239.7; 230.5 at 4x).
- Weight: +2.4 to +6.0 KB gzip per unit page (33 KB across all seven), with no extra requests.

Hero linked (score card fix 1, Creativity): each piece names its unit (pause the mouse on it, or tap it) and links
there; a legend under the stage lists the five units that have a piece and outlines their pieces on hover or focus.
Self-score Creativity 6.5 to 7, overall 7.5 to 7.6 (`.jury/localhost-3217/scorecard.md`; previous card archived as
`scorecard-6.md`). Units 01 and 04 still have no piece: now fix 2 on the card.

Review drawn (score card fix, Design): the six mixed problems on the final review have setup drawings in the unit
style, beside the question once the card is 600 px wide and under it before that. Self-score Design 7.5 to 8, overall
7.6 to 7.8 (`scorecard.md`; previous card archived as `scorecard-7.md`). One 78 fps desktop scroll reading in the first
re-shoot did not repeat (9 local runs and a second shoot: 240 fps).

Tray pieces for 01 and 04 (follow-up): a stopwatch and a puck on a string join the hero, land at the front of the pile,
stay on at every quality tier, and the legend now links all seven units. Home re-shot (`final-home`; the shoot before is
`final-home-before-pieces`): LCP 0.32 s desktop and 1.29 s phone, CLS 0, axe 0, scroll 240 fps. Its idle-motion flag is
the jury's wait landing on the end of the drop (`qa/idle-check.mjs`). Score card: Creativity 7 to 7.5 (self-score),
overall 7.9; `scorecard-8.md` archived.

Live examples (follow-up): one worked example per unit takes another value from a row of pills, and the prompt,
drawing, givens, work and answer follow (CSS `:has()`; works without JavaScript). Unit page re-shot (`final-unit`;
before is `final-unit-before-live`): LCP 0.35 s desktop and 1.54 s phone (1.48 s before), CLS 0, axe 0. Score card:
Content 8 to 8.5 (self-score), overall 7.95; `scorecard-9.md` archived.

Review gap (follow-up): each mixed problem's "Show solution" sits in the question's column, 16 px under the question
and beside the drawing; the opened solution spans the card under both. Review re-shot (`final-review`; before is
`final-review-before-gap`): LCP 0.24 s desktop, 1.03 s phone, CLS 0.001, axe 0. Scores unchanged; `scorecard-10.md` archived.

Drawing classes (follow-up): labels and lines take shared classes; all 84 drawings unchanged by computed style and
pixels (qa/fig-snapshot.mjs). Unit pages: raw HTML -19 KB on average, gzip only -0.9 KB (gzip had already folded the
repetition; the card had guessed a third). Unit re-shot (`final-unit`; before is `final-unit-before-slim`): LCP 0.32 s
desktop, 1.56 s phone (1.54 s before), CLS 0, axe 0. Scores unchanged; `scorecard-11.md` archived.
