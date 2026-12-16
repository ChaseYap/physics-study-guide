// The jury's idle check, replayed: a fresh load, a fixed wait, the pointer parked at the left edge,
// then two screenshots 1.5 s apart (cursor masked). Reports the changed share and where it changed.
import { chromium } from "playwright";
const waits = process.argv.slice(2).map(Number).filter(Boolean);
const b = await chromium.launch({ channel: "msedge" });
const scratch = await b.newPage();
const diff = (a, c) => scratch.evaluate(async ([a, c]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
  const [x, y] = await Promise.all([load(a), load(c)]);
  const cv = new OffscreenCanvas(x.width, x.height), g = cv.getContext("2d");
  g.drawImage(x, 0, 0); const A = g.getImageData(0, 0, x.width, x.height).data;
  g.clearRect(0, 0, x.width, x.height); g.drawImage(y, 0, 0); const C = g.getImageData(0, 0, x.width, x.height).data;
  let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - C[i]) + Math.abs(A[i + 1] - C[i + 1]) + Math.abs(A[i + 2] - C[i + 2]) > 24) {
    n++; const p = i / 4, px = p % x.width, py = (p / x.width) | 0;
    x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py);
  }
  return { share: +(n / (A.length / 4)).toFixed(5), box: n ? [x0, y0, x1, y1] : null };
}, [a.toString("base64"), c.toString("base64")]);
for (const w of waits) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const t0 = Date.now();
  await p.goto("http://localhost:3217/", { waitUntil: "load" });
  await p.waitForTimeout(w);
  await p.mouse.move(2, 450);
  await p.waitForTimeout(1500);
  const mask = [p.locator("#cursor")];
  const a = await p.screenshot({ mask });
  const ta = Date.now() - t0;
  await p.waitForTimeout(1500);
  const c = await p.screenshot({ mask });
  const r = await diff(a, c);
  const fl = await p.evaluate(() => document.querySelector(".hero-stage")?.dataset.frameloop);
  console.log(`wait ${w}: first shot at ${ta} ms after start; changed ${r.share} (jury flags > 0.0005) box ${JSON.stringify(r.box)}; frameloop now ${fl}`);
  await ctx.close();
}
await b.close();
