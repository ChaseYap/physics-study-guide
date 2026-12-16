import { chromium } from "playwright";
const url = process.argv[2] ?? "http://localhost:3217/";
const b = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
await ctx.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__shifts.push({
        t: Math.round(e.startTime),
        v: +e.value.toFixed(4),
        src: e.sources.map((s) => {
          const n = s.node;
          const d = n && n.nodeType === 1 ? n.tagName.toLowerCase() + (n.className && typeof n.className === "string" ? "." + n.className.trim().split(/\s+/).slice(0, 2).join(".") : "") : n ? "#text:" + (n.textContent || "").slice(0, 30) : "?";
          return `${d} ${Math.round(s.previousRect.y)}->${Math.round(s.currentRect.y)} h${Math.round(s.previousRect.height)}->${Math.round(s.currentRect.height)}`;
        }),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
});
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
await p.goto(url, { waitUntil: "load", timeout: 90000 });
await p.waitForTimeout(6000);
const shifts = await p.evaluate(() => window.__shifts);
console.log("CLS total", shifts.reduce((a, s) => a + s.v, 0).toFixed(3));
for (const s of shifts) console.log(s.t, s.v, s.src.join(" | "));
await b.close();
