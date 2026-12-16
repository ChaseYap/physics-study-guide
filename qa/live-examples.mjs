// The live example on every unit page: each value shows exactly one version of every part that
// changes, the drawing and the spoken answer follow, keys work, phones get 44 px pills, Try first
// never speaks the answer, reduced motion skips the flash, nothing overflows.
import { chromium } from "playwright";
const BASE = "http://localhost:3217";
const LIVE = { "tools-of-physics": "mph-to-ms", "describing-motion": "stopping", "falling-objects": "thrown-up", "newtons-laws": "fbd-accel", "circular-motion": "car-curve", "work-energy-power": "coaster", momentum: "railcars" };
const b = await chromium.launch({ channel: "msedge" });
const out = { problems: [] };
const bad = (m) => out.problems.push(m);

const state = (p, id) => p.evaluate((id) => {
  const a = document.getElementById(`ex-${id}`);
  const vars = [...a.querySelectorAll(".live-var")];
  const groups = vars.filter((v) => v.dataset.v === "0").length;
  const shown = vars.filter((v) => getComputedStyle(v).display !== "none");
  const fig = [...a.querySelectorAll("figure svg")].find((s) => s.getClientRects().length);
  return {
    groups,
    shown: shown.length,
    shownIdx: [...new Set(shown.map((v) => v.dataset.v))],
    checked: a.querySelector(".live-in:checked")?.dataset.i,
    pill: a.querySelector(".live-in:checked")?.nextElementSibling?.textContent,
    said: a.querySelector('.live-ctl [aria-live]')?.textContent,
    figAlt: fig?.getAttribute("aria-label") ?? null,
    prompt: a.querySelector(".example-head p")?.closest(".live-var") ? [...a.querySelectorAll(".example-head .live-var p")].find((x) => x.getClientRects().length)?.textContent : a.querySelector(".example-head p")?.textContent,
    flash: a.querySelector(".live-flash > :not(figure)") ? getComputedStyle(a.querySelector(".live-flash > :not(figure)")).animationName : null,
    overflow: document.documentElement.scrollWidth - innerWidth,
  };
}, id);

for (const [name, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const p = await b.newPage(opts);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  out[name] = {};
  for (const [slug, id] of Object.entries(LIVE)) {
    await p.goto(`${BASE}/units/${slug}`, { waitUntil: "networkidle" });
    const ex = p.locator(`#ex-${id}`);
    await ex.scrollIntoViewIfNeeded();
    const s0 = await state(p, id);
    const pills = ex.locator(".live-pill");
    const n = await pills.count();
    const row = { values: n, groups: s0.groups, base: s0.pill, steps: [] };
    if (s0.shown !== s0.groups) bad(`${name} ${id}: at load ${s0.shown} parts shown for ${s0.groups} groups`);
    for (let i = 0; i < n; i++) {
      if (name === "phone") await pills.nth(i).tap(); else await pills.nth(i).click();
      await p.waitForTimeout(120);
      const s = await state(p, id);
      const num = (await pills.nth(i).textContent()).split(" ")[0];
      if (s.checked !== String(i)) bad(`${name} ${id}: pill ${i} not checked`);
      if (s.shown !== s.groups || s.shownIdx.length !== 1 || s.shownIdx[0] !== String(i)) bad(`${name} ${id} @${i}: shown ${s.shown}/${s.groups} idx ${s.shownIdx}`);
      if (s.figAlt !== null && !s.figAlt.includes(num) && !(id === "railcars")) bad(`${name} ${id} @${i}: drawing says "${s.figAlt}"`);
      if (!s.prompt?.includes(num) && id !== "railcars") bad(`${name} ${id} @${i}: prompt "${s.prompt}"`);
      if (!s.said?.startsWith(s.pill)) bad(`${name} ${id} @${i}: said "${s.said}"`);
      if (s.overflow > 0) bad(`${name} ${id} @${i}: page overflows by ${s.overflow}`);
      row.steps.push(`${s.pill} → ${s.said?.slice(s.pill.length + 2)}`);
      if (i === 0) row.flash = s.flash;
    }
    if (name === "desktop") {
      // Keys: from the checked radio, ArrowLeft moves the pick back one value.
      await ex.locator(".live-in:checked").focus();
      await p.keyboard.press("ArrowLeft");
      await p.waitForTimeout(120);
      const k = await state(p, id);
      row.arrowLeft = `${k.pill} (index ${k.checked})`;
      if (k.checked !== String(n - 2)) bad(`desktop ${id}: ArrowLeft from last gave ${k.checked}`);
      row.focusRing = await ex.locator(".live-pill").nth(n - 2).evaluate((el) => getComputedStyle(el).outlineStyle);
      // Hover moves the pill.
      await pills.nth(0).hover();
      await p.waitForTimeout(250);
      row.hoverTransform = await pills.nth(0).evaluate((el) => getComputedStyle(el).transform);
      if (id === "stopping") {
        await pills.nth(0).click();
        await p.waitForTimeout(250);
        await ex.screenshot({ path: `qa/out/live-${id}-desktop.png` });
      }
      if (id === "railcars") {
        await pills.nth(1).click();
        await p.waitForTimeout(1300);
        await ex.screenshot({ path: `qa/out/live-${id}-desktop.png` });
      }
    } else {
      row.pillHeights = await pills.evaluateAll((ps) => [...new Set(ps.map((x) => Math.round(x.getBoundingClientRect().height)))]);
      if (row.pillHeights.some((h) => h < 44)) bad(`phone ${id}: pill height ${row.pillHeights}`);
      if (id === "thrown-up" || id === "fbd-accel") {
        await pills.nth(id === "thrown-up" ? 4 : 4).tap();
        await p.waitForTimeout(1300);
        await ex.screenshot({ path: `qa/out/live-${id}-phone.png` });
      }
    }
    out[name][id] = row;
  }
  out[name].errors = errors;
  await p.close();
}

// Try first: the spoken line never carries the answer while the work is hidden.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("arcwise-try-first", "on"));
  const p = await ctx.newPage();
  await p.goto(`${BASE}/units/describing-motion`, { waitUntil: "networkidle" });
  const ex = p.locator("#ex-stopping");
  await ex.scrollIntoViewIfNeeded();
  await ex.locator(".live-pill").nth(0).click();
  await p.waitForTimeout(150);
  out.tryFirst = { said: await ex.locator(".live-ctl [aria-live]").textContent(), workShown: await ex.locator(".step-hideable").first().isVisible() };
  if (/−5|-5/.test(out.tryFirst.said)) bad(`try first: said the answer "${out.tryFirst.said}"`);
  await ctx.close();
}
// Reduced motion: no flash.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/units/circular-motion`, { waitUntil: "networkidle" });
  const ex = p.locator("#ex-car-curve");
  await ex.scrollIntoViewIfNeeded();
  await ex.locator(".live-pill").nth(4).click();
  await p.waitForTimeout(150);
  out.reduced = { flashed: await ex.locator(".live-flash").count(), shown: (await state(p, "car-curve")).shownIdx };
  if (out.reduced.flashed) bad("reduced motion: flash ran");
  await ctx.close();
}
// No JavaScript: the radios alone switch the versions.
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/units/work-energy-power`, { waitUntil: "load" });
  const ex = p.locator("#ex-coaster");
  await ex.locator(".live-pill").nth(3).click();
  const s = await state(p, "coaster");
  out.noJs = { shown: s.shownIdx, prompt: s.prompt };
  if (s.shownIdx.join() !== "3") bad(`no JS: shown ${s.shownIdx}`);
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
