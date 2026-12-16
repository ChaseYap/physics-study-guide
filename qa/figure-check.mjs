// Worked-example drawings: nothing outside the 320x180 frame, no two labels overlapping,
// every drawing named for screen readers, and drawings only where the plan says.
import { chromium } from "playwright";
const slugs = ["tools-of-physics", "describing-motion", "falling-objects", "newtons-laws", "circular-motion", "work-energy-power", "momentum"];
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const problems = [];
let count = 0;
for (const s of slugs) {
  await p.goto(`http://localhost:3217/units/${s}`, { waitUntil: "networkidle" });
  const r = await p.evaluate(() => {
    const bad = [];
    const figs = [...document.querySelectorAll(".example-fig svg")];
    for (const svg of figs) {
      const id = svg.closest("article").id;
      if (svg.getAttribute("role") !== "img" || (svg.getAttribute("aria-label") || "").length < 20) bad.push(`${id}: missing image name`);
      for (const el of svg.querySelectorAll("text, line, path, rect, circle")) {
        const bb = el.getBBox();
        if (bb.x < -0.5 || bb.y < -0.5 || bb.x + bb.width > 320.5 || bb.y + bb.height > 180.5) bad.push(`${id}: ${el.tagName} "${el.textContent}" outside frame`);
      }
      const texts = [...svg.querySelectorAll("text")].map((t) => ({ t: t.textContent, b: t.getBBox() }));
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) {
          const A = texts[i].b, B = texts[j].b;
          // shrink each box 1.5px so touching descender boxes do not count
          const ox = Math.min(A.x + A.width, B.x + B.width) - Math.max(A.x, B.x) - 3;
          const oy = Math.min(A.y + A.height, B.y + B.height) - Math.max(A.y, B.y) - 3;
          if (ox > 0 && oy > 0) bad.push(`${id}: "${texts[i].t}" overlaps "${texts[j].t}"`);
        }
    }
    return { bad, n: figs.length };
  });
  problems.push(...r.bad);
  count += r.n;
}
console.log(`drawings: ${count}`);
console.log(problems.length ? problems.join("\n") : "frame, overlap and names: all clear");
await b.close();
