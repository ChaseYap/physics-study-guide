// Progress kept on this device: reading, Try first, the home grid, resume, clear/undo,
// hydration, layout shift and axe with progress saved.
import { chromium } from "playwright";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const base = "http://localhost:3217";
const out = {};
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const store = () => p.evaluate(() => JSON.parse(localStorage.getItem("arcwise-progress") || "null"));
const lineText = () => p.evaluate(() => document.querySelector(".resume-line")?.textContent.trim());
const cardText = (slug) => p.evaluate((s) => document.querySelector(`a.unit-card[href="/units/${s}"] .card-counts`)?.textContent.trim(), slug);
// Examples are counted from 1. Each sits in its own wrapper, so pick by index, not nth-of-type.
const centreAnswer = (i) => p.evaluate((n) => { const el = document.querySelectorAll("article.example")[n - 1].querySelector(".example-steps > li:last-child"); const r = el.getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - innerHeight / 2 + r.height / 2); }, i);

// 1. Fresh visitor.
await p.goto(base + "/", { waitUntil: "networkidle" });
out.fresh = { line: await lineText(), card: await cardText("falling-objects") };

// 2. Read example 1 (answer on screen 1.6 s); scroll past example 2 quickly.
await p.goto(base + "/units/falling-objects", { waitUntil: "networkidle" });
const ids = await p.evaluate(() => [...document.querySelectorAll("article.example")].map((a) => a.id.replace(/^ex-/, "")));
out.unitExamples = ids.length;
await centreAnswer(1); await p.waitForTimeout(1600);
await centreAnswer(2); await p.waitForTimeout(300);
await centreAnswer(4); await p.waitForTimeout(300);
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
let s = await store();
out.afterReading = { last: s?.last, read: s?.units["falling-objects"]?.read, marks: await p.evaluate(() => [...document.querySelectorAll(".read-mark")].map((m) => m.closest("article").id)) };

// 3. Try first on: example 3's answer is hidden, so it must not count until revealed.
await p.locator("button[role=switch]").click();
await p.waitForTimeout(200);
await p.evaluate(() => document.querySelectorAll("article.example")[2].scrollIntoView({ block: "center" }));
await p.waitForTimeout(1600);
const hiddenRead = (await store()).units["falling-objects"].read.includes(ids[2]);
await p.locator("article.example").nth(2).locator(".example-gate button").click();
await p.waitForTimeout(200);
await centreAnswer(3); await p.waitForTimeout(1600);
const revealedRead = (await store()).units["falling-objects"].read.includes(ids[2]);
out.tryFirst = { countedWhileHidden: hiddenRead, countedAfterReveal: revealedRead };
await p.locator("button[role=switch]").click();

// 4. Home: ticks on the card and the resume line.
await p.goto(base + "/", { waitUntil: "networkidle" });
out.home = { line: await lineText(), card: await cardText("falling-objects"), other: await cardText("momentum"),
  ticks: await p.evaluate(() => { const t = document.querySelector('a.unit-card[href="/units/falling-objects"] .progress-ticks'); return t ? [t.children.length, t.querySelectorAll("[data-on]").length] : null; }) };
await p.evaluate(() => document.querySelector("#units").scrollIntoView());
await p.waitForTimeout(900);
await p.screenshot({ path: "qa/out/progress-home-1440.png", clip: { x: 0, y: 0, width: 1440, height: 900 } });
await p.addScriptTag({ path: axePath });
out.home.axe = await p.evaluate(async () => (await axe.run(document, { resultTypes: ["violations"] })).violations.map((v) => `${v.id}:${v.nodes.length}`));

// 5. Resume link lands on the first unread example, clear of the sticky header and tabs.
await p.locator(".resume-link").click();
await p.waitForURL(/falling-objects#ex-/);
await p.waitForTimeout(1500);
out.resume = await p.evaluate(() => { const el = document.querySelector(location.hash); return { hash: location.hash, top: Math.round(el.getBoundingClientRect().top) }; });
out.resume.expected = "#ex-" + ids[1];
await p.screenshot({ path: "qa/out/progress-resume.png" });

// 6. Clear, undo, clear and let undo lapse.
await p.goto(base + "/", { waitUntil: "networkidle" });
await p.evaluate(() => document.querySelector("#units").scrollIntoView());
await p.locator(".resume-line button", { hasText: "Clear progress" }).click();
await p.waitForTimeout(200);
out.cleared = { line: await lineText(), stored: await store(), card: await cardText("falling-objects") };
await p.locator(".resume-line button", { hasText: "Undo" }).click();
await p.waitForTimeout(200);
out.undone = { line: await lineText(), card: await cardText("falling-objects") };
await p.locator(".resume-line button", { hasText: "Clear progress" }).click();
await p.waitForTimeout(8600);
out.lapsed = { line: await lineText(), stored: await store() };
out.errors = errors;
await ctx.close();

// 7. Layout shift on a throttled phone with progress already saved, opening at the grid.
const saved = JSON.stringify({ last: "falling-objects", units: { "falling-objects": { visited: Date.now(), read: ids.slice(0, 3) }, momentum: { visited: Date.now(), read: [] } } });
for (const [label, preset] of [["none", null], ["saved", saved]]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await c.addInitScript((v) => {
    if (v) localStorage.setItem("arcwise-progress", v);
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  }, preset);
  const q = await c.newPage();
  const cdp = await c.newCDPSession(q);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await q.goto(base + "/#units", { waitUntil: "networkidle" });
  await q.waitForTimeout(2500);
  out[`clsPhone_${label}`] = +(await q.evaluate(() => window.__cls)).toFixed(4);
  if (label === "saved") {
    await q.evaluate(() => document.querySelector(".resume-line").scrollIntoView({ block: "start" }));
    await q.evaluate(() => scrollBy(0, -120));
    await q.waitForTimeout(800);
    await q.screenshot({ path: "qa/out/progress-home-375.png" });
    out.phoneOverflow = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  }
  await c.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
