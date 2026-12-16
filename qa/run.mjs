/**
 * Production QA for the study guide. Run against `next start`:
 *   node qa/run.mjs [baseUrl] [--still] [--only=shots,hover,transition,fps,touch,reduced]
 * Uses the locally installed Microsoft Edge through Playwright (no browser download).
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.argv.find((a) => a.startsWith("http")) ?? "http://localhost:3217";
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) ?? "").replace("--only=", "").split(",").filter(Boolean);
const CAPTURE_STILL = process.argv.includes("--still");
const OUT = path.resolve("qa/out");
fs.mkdirSync(OUT, { recursive: true });
const want = (k) => ONLY.length === 0 || ONLY.includes(k);
const report = {};

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--enable-unsafe-swiftshader"],
});

async function settle(page, ms = 4500) {
  await page.waitForTimeout(ms);
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 300));
  });
}

/* ---------------------------------------------------------------- */
/* 0. GPU info                                                       */
/* ---------------------------------------------------------------- */
{
  const page = await browser.newPage();
  await page.goto("about:blank");
  report.renderer = await page.evaluate(() => {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return "no webgl";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
  await page.close();
}

/* ---------------------------------------------------------------- */
/* 1. Static still of the settled hero scene                         */
/* ---------------------------------------------------------------- */
if (CAPTURE_STILL) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 30000 });
  await page.addStyleTag({ content: ".hero-drop{display:none!important}" });
  await page.waitForTimeout(300);
  const stage = page.locator(".hero-stage");
  await stage.screenshot({ path: path.resolve("public/hero-still.jpg"), type: "jpeg", quality: 84 });
  const box = await stage.boundingBox();
  report.still = { width: Math.round(box.width * 2), height: Math.round(box.height * 2) };
  await ctx.close();

  // Square still for phones (the stage is 1:1 below 768px, with fewer bodies).
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pp = await phone.newPage();
  await pp.goto(BASE + "/", { waitUntil: "networkidle" });
  await pp.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 30000 });
  await pp.addStyleTag({ content: ".hero-drop{display:none!important}" });
  await pp.waitForTimeout(300);
  const sq = pp.locator(".hero-stage");
  await sq.screenshot({ path: path.resolve("public/hero-still-sq.jpg"), type: "jpeg", quality: 84 });
  const sqBox = await sq.boundingBox();
  report.stillSquare = { width: Math.round(sqBox.width * 2), height: Math.round(sqBox.height * 2) };
  await phone.close();
}

/* ---------------------------------------------------------------- */
/* 2. Screenshots of every main page at 375 / 768 / 1440             */
/* ---------------------------------------------------------------- */
if (want("shots")) {
  const pages = [
    ["home", "/"],
    ["unit-00", "/units/tools-of-physics"],
    ["unit-02", "/units/falling-objects"],
    ["review", "/review"],
  ];
  report.shots = [];
  for (const width of [375, 768, 1440]) {
    const mobile = width < 768;
    const ctx = await browser.newContext({
      viewport: { width, height: width === 1440 ? 900 : width === 768 ? 1024 : 812 },
      deviceScaleFactor: 1,
      hasTouch: mobile,
      isMobile: mobile,
    });
    const page = await ctx.newPage();
    for (const [name, url] of pages) {
      await page.goto(BASE + url, { waitUntil: "networkidle" });
      await settle(page, name === "home" ? 4500 : 800);
      const fold = path.join(OUT, `${name}-${width}-fold.png`);
      await page.screenshot({ path: fold });
      await scrollThrough(page);
      const full = path.join(OUT, `${name}-${width}-full.png`);
      await page.screenshot({ path: full, fullPage: true });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      report.shots.push({ name, width, overflowX: overflow });
    }
    await ctx.close();
  }
}

/* ---------------------------------------------------------------- */
/* 3. Hover states (fine pointer)                                    */
/* ---------------------------------------------------------------- */
if (want("hover")) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await settle(page, 1500);
  report.hover = {};

  const card = page.locator(".unit-card").first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const cb = await card.boundingBox();
  await page.mouse.move(cb.x + cb.width * 0.3, cb.y + cb.height * 0.35, { steps: 8 });
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT, "hover-card.png"), clip: { x: cb.x - 40, y: cb.y - 40, width: cb.width + 80, height: cb.height + 80 } });
  report.hover.card = await page.evaluate(() => ({
    cursor: document.documentElement.dataset.cursor,
    label: document.querySelector(".cursor-label")?.textContent,
    labelOpacity: getComputedStyle(document.querySelector(".cursor-label")).opacity,
    cardTransform: getComputedStyle(document.querySelector(".unit-card")).transform,
  }));

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const btn = page.locator(".btn").first();
  const bb = await btn.boundingBox();
  // Approach from 60px away to see the magnetic pull.
  await page.mouse.move(bb.x + bb.width + 60, bb.y + bb.height / 2, { steps: 6 });
  await page.waitForTimeout(400);
  report.hover.magnetNear = await page.evaluate(() => getComputedStyle(document.querySelector(".btn").parentElement).transform);
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 6 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, "hover-button.png"), clip: { x: bb.x - 60, y: bb.y - 50, width: bb.width + 380, height: bb.height + 100 } });

  const nav = page.locator(".nav-item", { hasText: "Final review" });
  const nb = await nav.boundingBox();
  await page.mouse.move(nb.x + nb.width / 2, nb.y + nb.height / 2, { steps: 6 });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(OUT, "hover-nav.png"), clip: { x: nb.x - 240, y: 0, width: nb.width + 280, height: 64 } });
  await ctx.close();
}

/* ---------------------------------------------------------------- */
/* 4. Page transitions                                               */
/* ---------------------------------------------------------------- */
if (want("transition")) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => {
    window.__vt = 0;
    const orig = document.startViewTransition?.bind(document);
    if (orig) {
      document.startViewTransition = (arg) => {
        window.__vt++;
        return orig(arg);
      };
    }
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await settle(page, 1200);
  const card = page.locator(".unit-card").nth(2);
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, "transition-0-before.png") });
  const t0 = Date.now();
  await card.click();
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(OUT, "transition-1-mid.png") });
  await page.waitForURL("**/units/falling-objects");
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "transition-2-after.png") });
  const navToBack = await page.evaluate(() => window.__vt);
  // Unit -> review via the nav (indicator should slide).
  await page.locator(".nav-item", { hasText: "Final review" }).click();
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, "transition-3-nav-mid.png"), clip: { x: 900, y: 0, width: 540, height: 64 } });
  await page.waitForURL("**/review");
  report.transition = {
    viewTransitionsStarted: await page.evaluate(() => window.__vt),
    afterCardClick: navToBack,
    supported: await page.evaluate(() => "startViewTransition" in document),
    msToUnitPage: Date.now() - t0,
  };
  await ctx.close();
}

/* ---------------------------------------------------------------- */
/* 5. Frame timing over the 3D hero, normal and 4x CPU throttle      */
/* ---------------------------------------------------------------- */
async function measure(throttle) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.live === "true", null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  if (throttle > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });

  await page.evaluate(() => {
    window.__frames = [];
    let last = performance.now();
    const tick = (t) => {
      window.__frames.push(t - last);
      last = t;
      if (window.__recording) requestAnimationFrame(tick);
    };
    window.__recording = true;
    requestAnimationFrame(tick);
  });

  const stage = await page.locator(".hero-stage").boundingBox();
  const start = Date.now();
  let i = 0;
  while (Date.now() - start < 10000) {
    const t = (Date.now() - start) / 1000;
    const x = stage.x + stage.width * (0.5 + 0.4 * Math.sin(t * 2.1));
    const y = stage.y + stage.height * (0.6 + 0.25 * Math.sin(t * 3.3));
    await page.mouse.move(x, y, { steps: 2 });
    if (i % 25 === 12) await page.mouse.wheel(0, i % 50 === 12 ? 140 : -140);
    i++;
    await page.waitForTimeout(16);
  }
  const result = await page.evaluate(() => {
    window.__recording = false;
    const f = window.__frames.slice(5).sort((a, b) => a - b);
    const avg = f.reduce((s, v) => s + v, 0) / f.length;
    const p95 = f[Math.floor(f.length * 0.95)];
    const stage = document.querySelector(".hero-stage");
    return {
      frames: f.length,
      avgFps: +(1000 / avg).toFixed(1),
      avgFrameMs: +avg.toFixed(2),
      p95FrameMs: +p95.toFixed(2),
      tier: stage?.dataset.tier,
      frameloop: stage?.dataset.frameloop,
      qualityLog: window.__heroQuality ?? [],
      canvasDpr: (() => {
        const c = stage?.querySelector("canvas");
        return c ? +(c.width / c.getBoundingClientRect().width).toFixed(2) : null;
      })(),
    };
  });
  // Let it keep running throttled to see whether it degrades further / recovers.
  {
    await page.waitForTimeout(6000);
    result.after16s = await page.evaluate(() => {
      const stage = document.querySelector(".hero-stage");
      const c = stage?.querySelector("canvas");
      return {
        tier: stage?.dataset.tier,
        canvasDpr: c ? +(c.width / c.getBoundingClientRect().width).toFixed(2) : null,
        shadows: (() => { try { return !!c && c.__r3f !== undefined; } catch { return null; } })(),
        log: window.__heroQuality ?? [],
      };
    });
    if (throttle > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  }
  await page.screenshot({ path: path.join(OUT, `fps-${throttle}x.png`) });
  await ctx.close();
  return result;
}

if (want("fps") || ONLY.includes("fps20")) {
  report.fps = ONLY.includes("fps20") ? { throttled20x: await measure(20) } : { normal: await measure(1), throttled4x: await measure(4), throttled20x: await measure(20) };
}

/* ---------------------------------------------------------------- */
/* 6. Touch: no custom cursor                                        */
/* ---------------------------------------------------------------- */
if (want("touch")) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await settle(page, 3000);
  report.touch = await page.evaluate(() => ({
    finePointer: matchMedia("(hover: hover) and (pointer: fine)").matches,
    cursorAttr: document.documentElement.dataset.cursor ?? null,
    cursorNodes: document.querySelectorAll(".cursor-dot, .cursor-ring").length,
    lenis: document.documentElement.classList.contains("lenis"),
    bodyCountHint: document.querySelector(".hero-stage")?.dataset.live,
  }));
  await page.screenshot({ path: path.join(OUT, "touch-375.png") });
  await ctx.close();
}

/* ---------------------------------------------------------------- */
/* 7. Reduced motion: static image, no cursor, no Lenis              */
/* ---------------------------------------------------------------- */
if (want("reduced")) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await settle(page, 2500);
  report.reduced = await page.evaluate(() => {
    const img = document.querySelector(".hero-still");
    return {
      canvas: !!document.querySelector(".hero-stage canvas"),
      stillLoaded: !!img && img.complete && img.naturalWidth > 0,
      stillOpacity: img ? getComputedStyle(img).opacity : null,
      cursorAttr: document.documentElement.dataset.cursor ?? null,
      lenis: document.documentElement.classList.contains("lenis"),
    };
  });
  await page.screenshot({ path: path.join(OUT, "reduced-motion-1440.png") });
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
