import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
await ctx.addInitScript(() => {
  window.__trace = [];
  const t0 = performance.now();
  const tick = () => {
    const h1 = document.querySelector("h1");
    const grid = document.querySelector(".hero-grid");
    if (h1 && grid) {
      const spans = [...h1.querySelectorAll("span")].map((s) => `${Math.round(s.getBoundingClientRect().height)}`).join(",");
      const row = `h1 ${Math.round(h1.getBoundingClientRect().height)} [${spans}] grid@${Math.round(grid.getBoundingClientRect().top)} ff=${getComputedStyle(h1).fontFamily.split(",")[0]} fonts=${[...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/[^A-Za-z0-9 ]/g, "").slice(0, 14)).join("/")}`;
      if (window.__trace.at(-1)?.row !== row) window.__trace.push({ t: Math.round(performance.now() - t0), row });
    }
    if (performance.now() - t0 < 9000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
await p.goto("http://localhost:3217/", { waitUntil: "load", timeout: 90000 });
await p.waitForTimeout(6000);
for (const r of await p.evaluate(() => window.__trace)) console.log(r.t, r.row);
console.log(await p.evaluate(() => document.querySelector("h1").outerHTML.slice(0, 600)));
await b.close();
