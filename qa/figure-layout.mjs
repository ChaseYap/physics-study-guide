// Where each example's drawing lands at several widths: beside or under the prompt, prompt width,
// figure width, sideways overflow. Also captures the first example's header at each width.
import { chromium } from "playwright";
const widths = [1440, 1280, 1100, 1000, 999, 900, 768, 375];
const b = await chromium.launch({ channel: "msedge" });
for (const w of widths) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: "reduce", hasTouch: w < 768, isMobile: w < 768 });
  await p.goto("http://localhost:3217/units/falling-objects", { waitUntil: "networkidle" });
  const r = await p.evaluate(() => {
    const art = document.querySelector("article.example");
    const head = art.querySelector(".example-head");
    const fig = head.querySelector(".example-fig");
    const prompt = head.querySelector("p");
    const fr = fig.getBoundingClientRect(), pr = prompt.getBoundingClientRect(), hr = head.getBoundingClientRect();
    return {
      card: Math.round(art.getBoundingClientRect().width),
      prompt: Math.round(pr.width),
      fig: `${Math.round(fr.width)}x${Math.round(fr.height)}`,
      place: fr.top < pr.bottom - 4 ? "beside" : "under",
      head: Math.round(hr.height),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  const head = p.locator("article.example .example-head").first();
  await head.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  await head.screenshot({ path: `qa/out/figs/head-${w}.png` });
  console.log(w, JSON.stringify(r));
  await p.close();
}
await b.close();
