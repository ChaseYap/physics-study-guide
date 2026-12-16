// Width of the review's mixed-problem column and its question at several widths.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
for (const w of [1440, 1280, 1100, 1000, 900, 768, 600, 375]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto("http://localhost:3217/review", { waitUntil: "networkidle" });
  const r = await p.evaluate(() => {
    const li = document.querySelector("#mixed-title").closest("section").querySelector("ol > li");
    const content = li.children[1];
    const q = content.querySelector("p.prose-measure");
    return { li: Math.round(li.getBoundingClientRect().width), content: Math.round(content.getBoundingClientRect().width), q: Math.round(q.getBoundingClientRect().width) };
  });
  console.log(w, JSON.stringify(r));
  await p.close();
}
await b.close();
