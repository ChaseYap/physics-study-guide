// The stopwatch (01) and the puck on a string (04) in the hero: settled pile, and each one
// outlined by hovering its legend entry, on desktop and phone.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
const out = {};
const RUNS = +(process.argv.find((a) => a.startsWith("--runs="))?.slice(7) ?? 1);
for (let run = 1; run <= RUNS; run++)
for (const [name, opts] of [
  ["desktop", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }],
  ["phone", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }],
]) {
  const p = await b.newPage(opts);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto("http://localhost:3217/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.live === "true", null, { timeout: 20000 });
  const t0 = Date.now();
  await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 30000 });
  const settled = Date.now() - t0;
  await p.locator(".hero-figure").scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.locator(".hero-stage").screenshot({ path: `qa/out/pieces-${name}-settled-${run}.png` });
  for (const slug of ["describing-motion", "circular-motion"]) {
    await p.locator(`.hero-key a[href="/units/${slug}"]`).hover();
    await p.waitForTimeout(350);
    await p.locator(".hero-figure").screenshot({ path: `qa/out/pieces-${name}-${slug}-${run}.png` });
  }
  out[`${name}-${run}`] = { settledAfterMs: settled, errors, legend: await p.locator(".hero-key a").allTextContents() };
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
