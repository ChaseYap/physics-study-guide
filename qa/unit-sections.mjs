// Full-height desktop captures of each unit-page section, for judging the layout by eye.
// Usage: node qa/unit-sections.mjs [slug] [suffix]
import { chromium } from "playwright";
const slug = process.argv[2] || "falling-objects";
const suffix = process.argv[3] || "before";
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
await p.goto(`http://localhost:3217/units/${slug}`, { waitUntil: "networkidle" });
// Scroll through once so every reveal-on-scroll block has played.
const total = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += 500) {
  await p.evaluate((v) => window.scrollTo(0, v), y);
  await p.waitForTimeout(60);
}
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(900);
const out = [];
for (const id of ["ideas", "examples", "checks", "traps", "practice"]) {
  const el = p.locator(`#${id}`);
  const box = await el.evaluate((n) => { const r = n.getBoundingClientRect(); return { y: r.top + window.scrollY, height: r.height }; });
  const h = Math.min(box.height, 1500);
  await p.screenshot({ path: `qa/out/layout-${suffix}-${id}.png`, clip: { x: 0, y: box.y, width: 1440, height: h }, fullPage: true });
  out.push(`${id}: ${Math.round(box.height)}px tall`);
}
console.log(out.join("\n"));
await b.close();
