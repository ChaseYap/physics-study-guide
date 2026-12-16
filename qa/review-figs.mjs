// The final review's mixed-problem drawings.
// 1. Each drawing: inside its 320x180 frame, no overlapping labels, named for screen readers.
// 2. Placement at 8 widths: beside the question or under it, its width, no page overflow.
// 3. Pictures: each drawing at 2x (qa/out/figs/review-<n>.png) and the first cards at 1440, 1000 and 375.
import { chromium } from "playwright";
const URL = "http://localhost:3217/review";
const b = await chromium.launch({ channel: "msedge" });
const out = { problems: [], placement: {} };

{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto(URL, { waitUntil: "networkidle" });
  const r = await p.evaluate(() => {
    const bad = [];
    const figs = [...document.querySelectorAll(".practice-head .example-fig svg")];
    figs.forEach((svg, n) => {
      const id = `problem ${n + 1}`;
      if (svg.getAttribute("role") !== "img" || (svg.getAttribute("aria-label") || "").length < 20) bad.push(`${id}: missing image name`);
      for (const el of svg.querySelectorAll("text, line, path, rect, circle")) {
        const bb = el.getBBox();
        if (bb.x < -0.5 || bb.y < -0.5 || bb.x + bb.width > 320.5 || bb.y + bb.height > 180.5) bad.push(`${id}: ${el.tagName} "${el.textContent}" outside frame`);
      }
      const texts = [...svg.querySelectorAll("text")].map((t) => ({ t: t.textContent, b: t.getBBox() }));
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) {
          const A = texts[i].b, B = texts[j].b;
          const ox = Math.min(A.x + A.width, B.x + B.width) - Math.max(A.x, B.x) - 3;
          const oy = Math.min(A.y + A.height, B.y + B.height) - Math.max(A.y, B.y) - 3;
          if (ox > 0 && oy > 0) bad.push(`${id}: "${texts[i].t}" overlaps "${texts[j].t}"`);
        }
    });
    return { count: figs.length, bad };
  });
  out.count = r.count;
  out.problems = r.bad;
  const figs = p.locator(".practice-head .example-fig");
  for (let i = 0; i < r.count; i++) {
    await figs.nth(i).scrollIntoViewIfNeeded();
    await p.waitForTimeout(700);
    await figs.nth(i).screenshot({ path: `qa/out/figs/review-${i + 1}.png` });
  }
  await p.close();
}

for (const w of [1440, 1280, 1100, 1000, 900, 768, 600, 375]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: w <= 600 ? 2 : 1 });
  await p.goto(URL, { waitUntil: "networkidle" });
  out.placement[w] = await p.evaluate(() => {
    const head = document.querySelector(".practice-head");
    const text = head.children[0].getBoundingClientRect();
    const fig = head.querySelector(".example-fig").getBoundingClientRect();
    return {
      where: fig.top < text.bottom - 4 ? "beside" : "under",
      fig: Math.round(fig.width),
      text: Math.round(text.width),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  if ([1440, 1000, 375].includes(w)) {
    const first = p.locator("#mixed-title").locator("xpath=ancestor::section").locator("ol > li").first();
    await first.scrollIntoViewIfNeeded();
    await p.waitForTimeout(900);
    await first.screenshot({ path: `qa/out/figs/review-card-${w}.png` });
  }
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
