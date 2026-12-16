// Jury's phone setup (its launch flags, 4x CPU, slow 4G): sample the hero swap over time.
import { chromium } from "playwright";
const args = ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
let b;
try { b = await chromium.launch({ args }); console.log("bundled chromium"); } catch { for (const channel of ["chrome", "msedge"]) { try { b = await chromium.launch({ channel, args }); console.log(channel); break; } catch {} } }
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
const t0 = Date.now();
await p.goto("http://localhost:3217/", { waitUntil: "load", timeout: 60000 });
const rows = [];
let n = 0;
while (Date.now() - t0 < 9000) {
  const s = await p.evaluate(() => {
    const st = document.querySelector(".hero-stage");
    const c = document.createElement("canvas").getContext("webgl"); const e = c && c.getExtension("WEBGL_debug_renderer_info"); window.__r = c ? String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)).slice(0, 50) : "none";
    return { r: window.__r, live: st?.dataset.live, fl: st?.dataset.frameloop, still: +getComputedStyle(document.querySelector(".hero-still")).opacity, canvas: !!document.querySelector(".hero-canvas canvas") };
  });
  const t = Date.now() - t0;
  if (n % 2 === 0) await p.locator(".hero-stage").screenshot({ path: `qa/out/r3-phone-tl-${String(n).padStart(2, "0")}.png` });
  rows.push(`${t}ms ${n === 0 ? s.r + " " : ""}live=${s.live} frameloop=${s.fl ?? "-"} still=${s.still.toFixed(2)} canvas=${s.canvas}`);
  n++;
  await p.waitForTimeout(250);
}
console.log(rows.join("\n"));
await b.close();
