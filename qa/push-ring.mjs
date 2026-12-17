// The hero's "Push" cursor ring, close up at 2x, plus how far the pieces travel while the mouse sweeps
// across the tray (a rough measure of how hard they get flung) and how long they take to settle after.
import { chromium } from "playwright";
const out = process.argv[2] || "qa/out/push-ring";
const b = await chromium.launch({ channel: "msedge", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await p.goto("http://localhost:3217/", { waitUntil: "networkidle" });
await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 40000 });
const box = await p.locator(".hero-stage").boundingBox();
const cx = box.x + box.width * 0.5, cy = box.y + box.height * 0.55;
await p.mouse.move(cx - 200, cy);
await p.mouse.move(cx, cy, { steps: 12 });
await p.waitForTimeout(120);
await p.screenshot({ path: `${out}-ring.png`, clip: { x: cx - 70, y: cy - 70, width: 140, height: 140 } });
const ring = await p.evaluate(() => {
  const c = document.querySelectorAll(".cursor-ring-circle")[1];
  const r = c.getBoundingClientRect();
  return { mode: document.documentElement.dataset.cursorMode, size: Math.round(r.width), label: document.querySelector(".cursor-label").textContent };
});
// Sweep back and forth through the pile, then let go and time the settle.
const t0 = Date.now();
for (let k = 0; k < 3; k++) {
  await p.mouse.move(box.x + box.width * 0.15, cy, { steps: 25 });
  await p.mouse.move(box.x + box.width * 0.9, cy + 20, { steps: 25 });
}
const swept = Date.now() - t0;
await p.mouse.move(box.x + box.width * 0.5, box.y - 60, { steps: 5 });
const t1 = Date.now();
await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 40000 }).catch(() => {});
const settle = Date.now() - t1;
await p.screenshot({ path: `${out}-after.png`, clip: box });
console.log(JSON.stringify({ ring, sweptMs: swept, settleMs: settle }));
await b.close();
