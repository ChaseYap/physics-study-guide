// Jury's phone setup in Edge (its flags, 4x CPU, slow 4G). Full-page shots every 400 ms like
// Jury's settle loop, with the hero's state, until 16 s.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
const big = [];
p.on("response", async (r) => { const l = +(r.headers()["content-length"] || 0); if (/\.js|wasm/.test(r.url()) && l > 50000) big.push(`${r.url().split("/").pop()} ${Math.round(l / 1024)}KB`); });
const t0 = Date.now();
await p.goto("http://localhost:3217/", { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(1800);
let n = 0;
while (Date.now() - t0 < 16000) {
  await p.screenshot({ path: `qa/out/r3-tl2-${String(n).padStart(2, "0")}.png`, clip: { x: 0, y: 520, width: 390, height: 324 } });
  const s = await p.evaluate(() => {
    const st = document.querySelector(".hero-stage");
    const cv = document.querySelector(".hero-canvas");
    return { live: st?.dataset.live, still: +getComputedStyle(document.querySelector(".hero-still")).opacity, canvasEl: !!cv, canvas: !!cv?.querySelector("canvas"), cvOp: cv ? +getComputedStyle(cv).opacity : null, drop: !!document.querySelector(".hero-drop") };
  });
  console.log(`${String(n).padStart(2, "0")} ${Date.now() - t0}ms live=${s.live} still=${s.still.toFixed(2)} canvasEl=${s.canvasEl} canvas=${s.canvas} canvasOpacity=${s.cvOp} dropBtn=${s.drop}`);
  n++;
  await p.waitForTimeout(400);
}
console.log("large scripts:", big.join(", "));
await b.close();
