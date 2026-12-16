// Which part of the settled hero keeps moving? Diff two frames 2 s apart, 10 s after the drop.
import { chromium } from "playwright";
const vp = process.argv.includes("--phone")
  ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }
  : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext(vp);
const p = await ctx.newPage();
await p.goto("http://localhost:3217/", { waitUntil: "networkidle" });
await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.live === "true", null, { timeout: 20000 });
await p.addStyleTag({ content: ".hero-drop{display:none!important}" });
const stage = p.locator(".hero-stage");
await p.waitForTimeout(10000);
const a = await stage.screenshot();
await p.waitForTimeout(2000);
const c = await stage.screenshot({ path: "qa/out/lab-restless.png" });
const fl = await p.evaluate(() => document.querySelector(".hero-stage").dataset.frameloop);
const scratch = await ctx.newPage();
const box = await scratch.evaluate(async ([a, c]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
  const [ia, ic] = await Promise.all([load(a), load(c)]);
  const cv = document.createElement("canvas"); cv.width = ia.width; cv.height = ia.height;
  const g = cv.getContext("2d");
  g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, cv.width, cv.height).data;
  g.drawImage(ic, 0, 0); const dc = g.getImageData(0, 0, cv.width, cv.height).data;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
  for (let i = 0; i < da.length; i += 4) {
    if (Math.abs(da[i] - dc[i]) + Math.abs(da[i + 1] - dc[i + 1]) + Math.abs(da[i + 2] - dc[i + 2]) > 30) {
      const px = (i / 4) % cv.width, py = Math.floor(i / 4 / cv.width);
      n++; x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py);
    }
  }
  return { changed: n, box: n ? [x0, y0, x1, y1] : null, size: [cv.width, cv.height] };
}, [a.toString("base64"), c.toString("base64")]);
console.log(JSON.stringify({ frameloop: fl, ...box }));
await b.close();
