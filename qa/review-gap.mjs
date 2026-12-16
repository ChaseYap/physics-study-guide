// The review's mixed problems: how far each "Show solution" button sits under its question, and
// where the opened solution goes, at the widths where the drawing is beside or under the question.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
const out = { problems: [] };
for (const w of [1440, 1280, 1100, 900, 768, 600, 375]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto("http://localhost:3217/review", { waitUntil: "networkidle" });
  const rows = await p.evaluate(() => [...document.querySelectorAll(".practice-head")].map((h) => {
    const q = h.querySelector(".practice-q").getBoundingClientRect();
    const f = h.querySelector(".example-fig").getBoundingClientRect();
    const btn = h.querySelector(".practice-disc > button").getBoundingClientRect();
    const beside = f.left > q.right - 1;
    return { beside, qH: Math.round(q.height), figH: Math.round(f.height), gapUnderQ: Math.round(btn.top - q.bottom), btnVsFigBottom: Math.round(btn.top - f.bottom) };
  }));
  out[w] = rows.map((r) => `${r.beside ? "beside" : "under"} q${r.qH}/fig${r.figH} gap ${r.gapUnderQ}${r.beside ? "" : ` (below fig ${r.btnVsFigBottom})`}`);
  for (const [i, r] of rows.entries()) {
    if (r.beside && r.gapUnderQ > 20) out.problems.push(`${w} #${i + 1}: button ${r.gapUnderQ}px under the question`);
    if (!r.beside && r.btnVsFigBottom < 0) out.problems.push(`${w} #${i + 1}: button overlaps the drawing`);
  }
  // Open every solution: each body must start under the drawing and span the card.
  const n = await p.locator(".practice-disc > button").count();
  for (let i = 0; i < n; i++) await p.locator(".practice-disc > button").nth(i).click();
  await p.waitForTimeout(400);
  const opened = await p.evaluate(() => [...document.querySelectorAll(".practice-head")].map((h) => {
    const f = h.querySelector(".example-fig").getBoundingClientRect();
    const q = h.querySelector(".practice-q").getBoundingClientRect();
    const body = h.querySelector(".disclosure-body").getBoundingClientRect();
    const btn = h.querySelector(".practice-disc > button");
    return { open: btn.getAttribute("aria-expanded"), label: btn.textContent.trim().slice(0, 13), underFig: Math.round(body.top - f.bottom), spans: Math.round(body.width - (f.right - q.left)), bodyW: Math.round(body.width) };
  }));
  out[`${w}-open`] = opened.map((o) => `${o.open} "${o.label}" body ${o.underFig}px under fig, width ${o.bodyW} (${o.spans >= -1 ? "full" : "short " + o.spans})`);
  for (const [i, o] of opened.entries()) {
    if (o.open !== "true") out.problems.push(`${w} #${i + 1}: did not open`);
    if (o.underFig < 0) out.problems.push(`${w} #${i + 1}: solution overlaps the drawing`);
    if (o.spans < -1) out.problems.push(`${w} #${i + 1}: solution narrower than the card (${o.spans})`);
  }
  out[`${w}-overflow`] = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (w === 1440 || w === 375) {
    for (let i = 0; i < n; i++) await p.locator(".practice-disc > button").nth(i).click();
    await p.waitForTimeout(300);
    await p.locator(".practice-head").nth(2).scrollIntoViewIfNeeded();
    await p.evaluate(() => scrollBy(0, -80));
    await p.waitForTimeout(200);
    await p.screenshot({ path: `qa/out/review-gap-${w}.png` });
    await p.locator(".practice-disc > button").nth(2).click();
    await p.mouse.move(5, 5);
    await p.waitForTimeout(500);
    await p.screenshot({ path: `qa/out/review-gap-${w}-open.png` });
  }
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
