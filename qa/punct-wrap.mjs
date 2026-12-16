// Finds inline math whose following punctuation (. , ; : ! ? )) starts a new line,
// on every page at phone, tablet and desktop widths. Also expands every solution
// first, so hidden work is checked too.
import { chromium } from "playwright";
const slugs = ["tools-of-physics", "describing-motion", "falling-objects", "newtons-laws", "circular-motion", "work-energy-power", "momentum"];
const paths = ["/", "/review", ...slugs.map((s) => `/units/${s}`)];
const b = await chromium.launch({ channel: "msedge" });
let found = 0;
for (const width of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  for (const path of paths) {
    const res = await p.goto(`http://localhost:3217${path}`, { waitUntil: "networkidle" });
    if (res.status() !== 200) { console.log(`${path} status ${res.status()}`); continue; }
    await p.evaluate(() => document.querySelectorAll("button[aria-expanded='false']").forEach((x) => x.click()));
    await p.waitForTimeout(400);
    const bad = await p.evaluate(() => {
      const out = [];
      for (const k of document.querySelectorAll(".katex")) {
        const host = k.parentElement;
        let next = host.nextSibling;
        if (host.parentElement?.classList.contains("math-glue")) continue;
        if (!next || next.nodeType !== 3) continue;
        const m = next.textContent.match(/^[.,;:!?)]/);
        if (!m) continue;
        const r = document.createRange();
        r.setStart(next, 0);
        r.setEnd(next, 1);
        const pr = r.getClientRects()[0];
        const kr = [...k.getClientRects()].pop();
        if (!pr || !kr || pr.width === 0) continue;
        if (pr.top > kr.bottom - 4) out.push(`${k.textContent.slice(0, 30)}|${next.textContent.slice(0, 12)}`);
      }
      return out;
    });
    if (bad.length) { found += bad.length; console.log(`${width} ${path}: ${bad.join(" ; ")}`); }
  }
  await p.close();
}
console.log(`orphaned punctuation after math: ${found}`);
await b.close();
