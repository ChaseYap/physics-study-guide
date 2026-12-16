// Snapshot the top of a page on a throttled phone, before and after the late shift.
import { chromium } from "playwright";
const url = process.argv[2];
const b = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
await ctx.addInitScript(() => {
  window.__snaps = [];
  const snap = (label) => {
    const main = document.querySelector("main") || document.body;
    const rows = [];
    const walk = (el, depth) => {
      for (const c of el.children) {
        const r = c.getBoundingClientRect();
        if (r.top > 900) continue;
        rows.push(`${"  ".repeat(depth)}${c.tagName.toLowerCase()}${c.className && typeof c.className === "string" ? "." + c.className.split(" ")[0] : ""} y${Math.round(r.top)} h${Math.round(r.height)} scrollY${Math.round(scrollY)}`);
        if (depth < 4) walk(c, depth + 1);
      }
    };
    walk(main, 0);
    window.__snaps.push(label + "\n" + rows.slice(0, 26).join("\n"));
  };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.value > 0.05) { window.__bigAt = e.startTime; } }).observe({ type: "layout-shift", buffered: true });
  setTimeout(() => window.__snaps.push("@2000 " + [...document.fonts].map((f) => `${f.family}/${f.style}/${f.weight}/${f.status}/${(f.unicodeRange || "").slice(0, 12)}`).join(" ; ")), 2000);
  setTimeout(() => window.__snaps.push("@5000 " + [...document.fonts].map((f) => `${f.family}/${f.style}/${f.weight}/${f.status}/${(f.unicodeRange || "").slice(0, 12)}`).join(" ; ")), 5000);
});
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
await p.goto(url, { waitUntil: "load", timeout: 90000 });
await p.waitForTimeout(5500);
const { snaps, big } = await p.evaluate(() => ({ snaps: window.__snaps, big: window.__bigAt }));
console.log("big shift at", big && Math.round(big));
console.log(snaps.join("\n----\n"));
await b.close();
