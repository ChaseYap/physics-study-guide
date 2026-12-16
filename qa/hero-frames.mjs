// Frames of the hero swap on a phone: the still should be gone before any body enters the frame.
import { chromium } from "playwright";
const throttle = process.argv.includes("--throttle");
const b = await chromium.launch({ channel: "msedge", headless: true, args: ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
if (throttle) { const c = await ctx.newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 }); }
await p.goto("http://localhost:3217/", { waitUntil: "load" });
const stage = p.locator(".hero-stage");
await stage.scrollIntoViewIfNeeded();
await p.waitForSelector('.hero-stage[data-live="true"]', { timeout: 30000 });
const log = [];
const t0 = Date.now();
for (let i = 0; i < 8; i++) {
  const s = await p.evaluate(() => ({ still: +getComputedStyle(document.querySelector(".hero-still")).opacity }));
  const name = `qa/out/r3-hero-swap-${throttle ? "4x-" : ""}${i}.png`;
  await stage.screenshot({ path: name });
  log.push(`${Date.now() - t0}ms still=${s.still.toFixed(2)} ${name}`);
  await p.waitForTimeout(120);
}
console.log(log.join("\n"));
await b.close();
