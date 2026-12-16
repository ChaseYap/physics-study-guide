// axe on every unit page with the live example switched to its first value, so the versions
// that start hidden are checked too.
import { chromium } from "playwright";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const LIVE = { "tools-of-physics": "mph-to-ms", "describing-motion": "stopping", "falling-objects": "thrown-up", "newtons-laws": "fbd-accel", "circular-motion": "car-curve", "work-energy-power": "coaster", momentum: "railcars" };
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const [slug, id] of Object.entries(LIVE)) {
  await p.goto(`http://localhost:3217/units/${slug}`, { waitUntil: "networkidle" });
  await p.locator(`#ex-${id} .live-pill`).first().click();
  await p.waitForTimeout(200);
  await p.addScriptTag({ path: axePath });
  const r = await p.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}`));
  console.log(slug.padEnd(18), JSON.stringify(r));
}
await b.close();
