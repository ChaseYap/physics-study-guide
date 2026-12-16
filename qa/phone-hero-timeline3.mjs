// As timeline2, but opens a second page in the same context at 1.8 s, as Jury's settle step does,
// and reports whether the hero page is still visible and drawing frames.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await p.addInitScript(() => { window.__raf = 0; const tick = () => { window.__raf++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
const t0 = Date.now();
await p.goto("http://localhost:3217/", { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(1800);
const scratch = await ctx.newPage();
let n = 0, lastRaf = 0;
while (Date.now() - t0 < 16000) {
  await p.screenshot({ path: `qa/out/r3-tl3-${String(n).padStart(2, "0")}.png`, clip: { x: 0, y: 520, width: 390, height: 324 } });
  const s = await p.evaluate(() => {
    const st = document.querySelector(".hero-stage");
    const cv = document.querySelector(".hero-canvas");
    return { vis: document.visibilityState, focus: document.hasFocus(), raf: window.__raf, live: st?.dataset.live, still: +getComputedStyle(document.querySelector(".hero-still")).opacity, canvas: !!cv?.querySelector("canvas"), cvOp: cv ? +getComputedStyle(cv).opacity : null };
  });
  console.log(`${String(n).padStart(2, "0")} ${Date.now() - t0}ms vis=${s.vis} focus=${s.focus} rafs+${s.raf - lastRaf} live=${s.live} still=${s.still.toFixed(2)} canvas=${s.canvas} canvasOpacity=${s.cvOp}`);
  lastRaf = s.raf;
  n++;
  await p.waitForTimeout(400);
}
await scratch.close();
await b.close();
