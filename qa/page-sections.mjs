// Captures each labelled section of a page at one width, after every reveal has played.
// Usage: node qa/page-sections.mjs <path> <width> <prefix>
import { chromium } from "playwright";
const [rawPath = "units/falling-objects", width = "1440", prefix = "sec"] = process.argv.slice(2);
// Give the path without its leading slash: Git Bash rewrites "/units/..." into a Windows path.
const path = "/" + rawPath.replace(/^\/+/, "");
const w = Number(width);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: "reduce", hasTouch: w < 768, isMobile: w < 768 });
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
await p.goto(`http://localhost:3217${path}`, { waitUntil: "networkidle" });
const total = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += 500) {
  await p.evaluate((v) => window.scrollTo(0, v), y);
  await p.waitForTimeout(60);
}
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(900);
const boxes = await p.evaluate(() =>
  [...document.querySelectorAll("main section[aria-labelledby]")].map((n) => {
    const r = n.getBoundingClientRect();
    return { id: n.getAttribute("aria-labelledby").replace(/-title$/, ""), y: r.top + window.scrollY, height: r.height };
  }),
);
const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const out = [];
for (const s of boxes) {
  const h = Math.min(s.height, 1600);
  const file = `qa/out/${prefix}-${s.id}.png`;
  await p.screenshot({ path: file, clip: { x: 0, y: s.y, width: w, height: h }, fullPage: true });
  out.push(`${s.id}: ${Math.round(s.height)}px`);
}
console.log(`${path} @${w}: overflow=${overflow} errors=${errs.length} | ${out.join(", ")}`);
await b.close();
