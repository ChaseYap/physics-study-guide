// Throttled phone (Jury's settings): the late scene should be taken down and the still kept,
// with "Drop them again" offered; tapping it should then run the live drop.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
const state = () => p.evaluate(() => {
  const st = document.querySelector(".hero-stage");
  return `live=${st.dataset.live} still=${(+getComputedStyle(document.querySelector(".hero-still")).opacity).toFixed(2)} canvas=${!!document.querySelector(".hero-canvas canvas")} button=${!!document.querySelector(".hero-drop")}`;
});
const t0 = Date.now();
await p.goto("http://localhost:3217/", { waitUntil: "domcontentloaded", timeout: 60000 });
const log = async (tag) => console.log(`${tag} ${Date.now() - t0}ms ${await state()}`);
for (let i = 0; i < 12; i++) { await p.waitForTimeout(1000); await log("load"); }
await p.locator(".hero-stage").screenshot({ path: "qa/out/r3-late-still.png" });
const tap = Date.now();
await p.locator(".hero-drop").tap();
for (let i = 0; i < 8; i++) {
  await p.waitForTimeout(500);
  const s = await state();
  console.log(`tap+${Date.now() - tap}ms ${s}`);
  if (i === 3) await p.locator(".hero-stage").screenshot({ path: "qa/out/r3-late-after-tap.png" });
}
await b.close();
