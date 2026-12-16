// Lowest quality tier (half the pieces, 30x CPU throttle): no physics errors on the switch, on a re-drop,
// or after; the scene still comes to rest. (This crashed the page before pieces were disabled, not removed.)
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const t0 = Date.now();
const errs = [];
p.on("pageerror", (e) => errs.push(`${Date.now() - t0}ms ${e.message.slice(0, 90)} @ ${(e.stack || "").split("\n").slice(1, 4).map((l) => l.trim().slice(0, 110)).join(" < ")}`));
await p.goto("http://localhost:3217/", { waitUntil: "networkidle" });
await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.live === "true", null, { timeout: 20000 });
await p.mouse.move(700, 700);
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 30 });
let tier = "0";
while (Date.now() - t0 < 70000 && tier !== "4") {
  await p.waitForTimeout(500);
  tier = await p.evaluate(() => document.querySelector(".hero-stage")?.dataset.tier ?? "gone");
}
console.log(`${Date.now() - t0}ms tier=${tier} errors=${errs.length}`);
await p.waitForTimeout(2500);
await p.locator(".hero-stage").screenshot({ path: "qa/out/lab-tier4-hidden.png", timeout: 60000 });
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
await p.waitForTimeout(3000);
console.log(`${Date.now() - t0}ms after 3 s at tier 4: errors=${errs.length} stage=${await p.locator(".hero-stage").count()}`);
const dropAt = Date.now() - t0;
await p.locator(".hero-drop").click().catch((e) => console.log("click failed", e.message.slice(0, 80)));
await p.waitForTimeout(2000);
console.log(`drop clicked at ${dropAt}ms; errors=${errs.length} stage=${await p.locator(".hero-stage").count()}`);
await p.mouse.move(5, 450);
await p.addStyleTag({ content: ".hero-drop{display:none!important}" });
const settled = await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 30000 }).then(() => true, () => false);
await p.locator(".hero-stage").screenshot({ path: "qa/out/lab-tier4.png" });
const live = await p.evaluate(() => document.querySelector(".hero-stage")?.dataset.live);
const endTier = await p.evaluate(() => document.querySelector(".hero-stage")?.dataset.tier);
console.log(`after re-drop: settled=${settled} live=${live} tier now=${endTier} errors=${errs.length}`);
console.log(errs.slice(0, 4).join("\n"));
await b.close();
