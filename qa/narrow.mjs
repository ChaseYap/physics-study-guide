import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await b.newContext({ viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const out = {};
for (const slug of ["tools-of-physics", "describing-motion", "falling-objects", "work-energy-power", "momentum"]) {
  await p.goto(`http://localhost:3217/units/${slug}`, { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  out[slug] = await p.evaluate(() => {
    const lines = [...document.querySelectorAll(".math-line")].filter((e) => e.offsetParent !== null);
    const over = lines.filter((e) => e.scrollWidth - e.clientWidth > 1);
    const inner = [...document.querySelectorAll(".math-line .katex-display")].filter((e) => e.scrollWidth - e.clientWidth > 1).length;
    return { lines: lines.length, overflowing: over.length, marked: over.filter((e) => e.dataset.overflow === "more").length, pageOverflowX: document.documentElement.scrollWidth - innerWidth, innerScrollers: inner };
  });
}
// Scroll one marked line to its end: the fade should lift.
const el = p.locator('.math-line[data-overflow="more"]').first();
if (await el.count()) {
  await el.scrollIntoViewIfNeeded();
  await el.evaluate((e) => (e.scrollLeft = e.scrollWidth));
  await p.waitForTimeout(200);
  out.afterScrollToEnd = await el.evaluate((e) => e.dataset.overflow ?? "cleared");
  await el.evaluate((e) => (e.scrollLeft = 0));
  await p.waitForTimeout(200);
  await el.evaluate((e) => e.closest(".example-step")?.scrollIntoView({ block: "center" }));
  await p.waitForTimeout(400);
  await el.evaluate((e) => e.closest(".example-step").setAttribute("data-shot", "1"));
  await p.locator('[data-shot="1"]').screenshot({ path: "qa/out/r3-phone-320-overflow.png" });
}
console.log(JSON.stringify(out));
await b.close();
