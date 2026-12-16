// The hero's pieces link to their units.
// Desktop: rest the mouse on a piece -> outline, cursor tag, key entry lit; click -> that unit.
//          Hovering a key entry outlines that unit's pieces. The key works from the keyboard.
// Phone:   tap a piece -> outline and a link to its unit; tap the link -> that unit.
// Reduced motion: no scene, the key still links every unit, the hint stays hidden.
import { chromium } from "playwright";
const URL = "http://localhost:3217/";
const SLUG = { "00": "tools-of-physics", "01": "describing-motion", "02": "falling-objects", "03": "newtons-laws", "04": "circular-motion", "05": "work-energy-power", "06": "momentum" };
const b = await chromium.launch({ channel: "msedge" });
const out = {};

async function settled(p) {
  await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.live === "true", null, { timeout: 20000 });
  await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 30000 });
}
const state = (p) =>
  p.evaluate(() => {
    const st = document.querySelector(".hero-stage");
    return {
      cursor: st.dataset.cursor,
      label: st.dataset.cursorLabel,
      mode: document.documentElement.dataset.cursorMode,
      tag: document.querySelector(".cursor-label")?.textContent,
      lit: [...document.querySelectorAll(".hero-key a[data-on]")].map((a) => a.getAttribute("href")),
    };
  });

/* ---------------- desktop ---------------- */
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(URL, { waitUntil: "networkidle" });
  await settled(p);
  const box = await p.locator(".hero-stage").boundingBox();
  let found = null;
  let tried = 0;
  for (let gy = 0.4; gy <= 0.8 && !found; gy += 0.08)
    for (let gx = 0.1; gx <= 0.9 && !found; gx += 0.05) {
      const x = Math.round(box.x + box.width * gx), y = Math.round(box.y + box.height * gy);
      await p.mouse.move(x, y);
      await p.waitForTimeout(320);
      tried++;
      const s = await state(p);
      if (s.cursor === "tag") found = { x, y, ...s };
    }
  out.desktopFound = found ? { ...found, tried } : `nothing named after ${tried} points`;
  if (found) {
    await p.waitForTimeout(400);
    await p.locator(".hero-figure").screenshot({ path: "qa/out/hero-link-hover.png" });
    // Resting: what is under the pointer holds still. Two close-ups 700 ms apart should match.
    // (Pieces further off may still be rolling from the mouse coming in.)
    const clip = { x: found.x - 90, y: found.y - 90, width: 180, height: 180 };
    const a = await p.screenshot({ clip });
    await p.waitForTimeout(700);
    const c = await p.screenshot({ clip });
    out.desktopStillUnderPointer = Buffer.compare(a, c) === 0; // information only: a tipping piece may still settle
    const wa = await p.locator(".hero-stage").screenshot();
    await p.waitForTimeout(700);
    const wc = await p.locator(".hero-stage").screenshot();
    out.desktopWholeStageStill = Buffer.compare(wa, wc) === 0;
    const now = await state(p);
    out.desktopSameAfter1s = now.label === found.label;
    const number = now.label.slice(0, 2);
    out.desktopLitMatches = now.lit.length === 1 && now.lit[0] === `/units/${SLUG[number]}`;
    await Promise.all([p.waitForFunction(() => location.pathname.startsWith("/units/"), null, { timeout: 8000 }), p.mouse.click(found.x, found.y)]);
    out.desktopClickWent = p.url().replace("http://localhost:3217", "");
    out.desktopClickRight = out.desktopClickWent === `/units/${SLUG[number]}`;
    // Moving away clears the tag.
    await p.goto(URL, { waitUntil: "networkidle" });
    await settled(p);
    await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await p.waitForTimeout(60);
    await p.mouse.move(box.x + box.width * 0.5, box.y - 80);
    await p.waitForTimeout(400);
    out.desktopClearedOnLeave = (await state(p)).cursor === "view" && (await state(p)).lit.length === 0;
  }
  // Key hover outlines that unit's pieces.
  await p.locator('.hero-key a[href="/units/momentum"]').hover();
  await p.waitForTimeout(400);
  await p.locator(".hero-figure").screenshot({ path: "qa/out/hero-link-key-carts.png" });
  await p.locator('.hero-key a[href="/units/newtons-laws"]').hover();
  await p.waitForTimeout(400);
  await p.locator(".hero-figure").screenshot({ path: "qa/out/hero-link-key-newton.png" });
  // Keyboard: the key's links in order, with their names.
  await p.mouse.move(10, 10);
  out.keyLinks = await p.locator(".hero-key a").evaluateAll((as) => as.map((a) => `${a.getAttribute("href")} | ${a.textContent.replace(/\s+/g, " ").trim()}`));
  await p.locator('.hero-key a[href="/units/falling-objects"]').focus();
  await p.waitForTimeout(400);
  await p.locator(".hero-figure").screenshot({ path: "qa/out/hero-link-key-focus.png" });
  out.desktopErrors = errors;
  await ctx.close();
}

/* ---------------- phone ---------------- */
{
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(URL, { waitUntil: "networkidle" });
  await settled(p);
  await p.locator(".hero-stage").scrollIntoViewIfNeeded();
  const box = await p.locator(".hero-stage").boundingBox();
  let found = null;
  let empty = null;
  let tried = 0;
  for (let gy = 0.35; gy <= 0.85 && !found; gy += 0.08)
    for (let gx = 0.12; gx <= 0.88 && !found; gx += 0.08) {
      const x = Math.round(box.x + box.width * gx), y = Math.round(box.y + box.height * gy);
      await p.touchscreen.tap(x, y);
      await p.waitForTimeout(200);
      tried++;
      if (await p.locator(".hero-chip").count()) found = { gx, gy };
      else empty ??= { gx, gy };
    }
  out.phoneFound = found ? { ...found, tried } : `no tag after ${tried} taps`;
  if (found) {
    await p.waitForTimeout(400);
    await p.locator(".hero-figure").screenshot({ path: "qa/out/hero-link-tap.png" });
    {
      const [tx, ty] = await (async () => {
        const bb = await p.locator(".hero-stage").boundingBox();
        return [bb.x + bb.width * found.gx, bb.y + bb.height * found.gy];
      })();
      await p.screenshot({ path: "qa/out/hero-link-tap-zoom.png", clip: { x: tx - 70, y: ty - 70, width: 140, height: 140 } });
    }
    const chip = p.locator(".hero-chip");
    out.phoneChip = { text: (await chip.textContent()).replace(/\s+/g, " ").trim(), href: await chip.getAttribute("href"), lit: (await state(p)).lit };
    // Screenshots can scroll the page, so tap points are kept relative to the stage.
    const at = async (pt) => {
      const bb = await p.locator(".hero-stage").boundingBox();
      return [Math.round(bb.x + bb.width * pt.gx), Math.round(bb.y + bb.height * pt.gy)];
    };
    // A tap on empty floor (a point the scan found nothing at) clears it.
    out.phoneEmptyAt = empty;
    if (empty) await p.touchscreen.tap(...(await at(empty)));
    await p.waitForTimeout(250);
    out.phoneClearedOnFloorTap = (await p.locator(".hero-chip").count()) === 0;
    await p.touchscreen.tap(...(await at(found)));
    await p.waitForTimeout(250);
    const href = await p.locator(".hero-chip").getAttribute("href");
    const cb = await p.locator(".hero-chip").boundingBox();
    await Promise.all([p.waitForFunction(() => location.pathname.startsWith("/units/"), null, { timeout: 8000 }), p.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2)]);
    out.phoneChipWent = p.url().replace("http://localhost:3217", "") === href;
    await p.goto(URL, { waitUntil: "networkidle" });
  }
  out.phoneOverflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await p.locator(".hero-key").scrollIntoViewIfNeeded();
  await p.locator(".hero-figure").screenshot({ path: "qa/out/hero-link-phone-key.png" });
  out.phoneKeyTargets = await p.locator(".hero-key a").evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().height)));
  out.phoneErrors = errors;
  await ctx.close();
}

/* ---------------- reduced motion ---------------- */
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  out.reduced = await p.evaluate(() => ({
    live: document.querySelector(".hero-stage").dataset.live,
    canvas: !!document.querySelector(".hero-stage canvas"),
    links: document.querySelectorAll(".hero-key a").length,
    hint: getComputedStyle(document.querySelector(".hero-key-hint")).visibility,
  }));
  await p.locator(".hero-figure").screenshot({ path: "qa/out/hero-link-reduced.png" });
  await ctx.close();
}

console.log(JSON.stringify(out, null, 1));
await b.close();
