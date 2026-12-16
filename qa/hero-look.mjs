// The hero scene by eye: desktop and phone, mid-drop and settled, plus how long it takes to settle.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
const out = {};
for (const [name, opts] of [
  ["desktop", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }],
  ["phone", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
]) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto("http://localhost:3217/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.live === "true", null, { timeout: 20000 });
  const t0 = Date.now();
  await p.addStyleTag({ content: ".hero-drop{display:none!important}" });
  const stage = p.locator(".hero-stage");
  await p.waitForTimeout(900);
  await stage.screenshot({ path: `qa/out/lab-${name}-drop.png` });
  await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 30000 });
  out[name] = { settledAfterMs: Date.now() - t0, errors };
  await p.waitForTimeout(300);
  await stage.screenshot({ path: `qa/out/lab-${name}-settled.png` });
  await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
