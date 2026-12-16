// Desktop hover on the 404's two buttons and the home outline button: settled hover state,
// cursor tone, and a clipped rest/hover pair of each.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const out = [];
for (const [url, name, sel] of [
  ["/missing", "404-all-units", 'a.btn:not(.btn-ghost)'],
  ["/missing", "404-final-review", "a.btn-ghost"],
  ["/", "home-final-review", "a.btn-ghost"],
]) {
  await p.goto("http://localhost:3217" + url, { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  const el = p.locator(sel).first();
  const box = await el.boundingBox();
  const clip = { x: box.x - 30, y: box.y - 30, width: box.width + 60, height: box.height + 60 };
  await p.mouse.move(box.x - 200, box.y + box.height / 2);
  await p.waitForTimeout(400);
  await p.screenshot({ path: `qa/out/r3-hover-${name}-rest.png`, clip });
  await p.mouse.move(box.x + box.width / 2 - 20, box.y + box.height / 2, { steps: 8 });
  await p.waitForTimeout(450);
  await p.screenshot({ path: `qa/out/r3-hover-${name}-hover.png`, clip });
  const s = await el.evaluate((e) => { const cs = getComputedStyle(e); return { bg: cs.backgroundColor, color: cs.color, translate: cs.translate, tone: document.documentElement.dataset.cursorTone ?? "-" }; });
  out.push(`${name}: ${JSON.stringify(s)}`);
}
console.log(out.join("\n"));
await b.close();

// The tone must go back to ink on an ordinary link after a button.
{
  const b2 = await chromium.launch({ channel: "msedge" });
  const p2 = await b2.newPage({ viewport: { width: 1440, height: 900 } });
  await p2.goto("http://localhost:3217/missing", { waitUntil: "networkidle" });
  await p2.waitForTimeout(800);
  const btn = await p2.locator("a.btn").first().boundingBox();
  await p2.mouse.move(btn.x + 30, btn.y + btn.height / 2, { steps: 6 });
  await p2.waitForTimeout(300);
  const onBtn = await p2.evaluate(() => document.documentElement.dataset.cursorTone ?? "ink");
  const link = await p2.locator("main a[href^='/units/']").first().boundingBox();
  await p2.mouse.move(link.x + 60, link.y + link.height / 2, { steps: 10 });
  await p2.waitForTimeout(400);
  const onLink = await p2.evaluate(() => ({ tone: document.documentElement.dataset.cursorTone ?? "ink", ring: getComputedStyle(document.querySelector(".cursor-ring-circle")).borderTopColor }));
  console.log("tone on button:", onBtn, "| then on unit link:", JSON.stringify(onLink));
  await b2.close();
}
