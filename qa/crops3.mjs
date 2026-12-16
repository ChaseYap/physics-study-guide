import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", headless: true });
for (const [w, h, mobile] of [[1440, 900, false], [375, 812, true]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto("http://localhost:3217/units/falling-objects", { waitUntil: "networkidle" });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  const onFinal = p.locator("h2", { hasText: "On the final" }).locator("xpath=ancestor::div[contains(@class,'two-col')][1]");
  await onFinal.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  await onFinal.screenshot({ path: `qa/out/r3-onfinal-${w}.png` });
  const intro = p.locator("#examples .two-col").first();
  await intro.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  await intro.screenshot({ path: `qa/out/r3-examples-intro-${w}.png` });
  await ctx.close();
}
await b.close();
