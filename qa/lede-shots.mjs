import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge", headless: true });
for (const [w, path, name] of [[390, "/units/falling-objects", "falling-390"], [390, "/", "home-390"], [1440, "/units/newtons-laws", "newtons-1440"]]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("http://localhost:3217" + path, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1200);
  await p.locator(".t-lede").first().screenshot({ path: `qa/out/r3-lede-${name}.png` });
  await p.close();
}
await b.close();
