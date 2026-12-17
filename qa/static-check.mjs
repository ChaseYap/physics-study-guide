// A static build served at <base>: every page loads with styles, math, drawings, the hero, the live
// examples, links that stay under <base>, and no failed requests or errors. Usage: node qa/static-check.mjs <base-url>
import { chromium } from "playwright";
const BASE = (process.argv[2] || "http://localhost:3217").replace(/\/$/, "");
const b = await chromium.launch({ channel: "msedge", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const out = { problems: [] };
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const bad = [];
  p.on("pageerror", (e) => bad.push("pageerror " + e.message));
  p.on("console", (m) => m.type() === "error" && !(m.location()?.url || "").endsWith("/missing") && bad.push("console " + m.text() + " @ " + (m.location()?.url || "")));
  p.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/missing") && bad.push(`${r.status()} ${r.url()}`));
  for (const path of ["/", "/units/falling-objects", "/units/momentum", "/review"]) {
    await p.goto(BASE + path, { waitUntil: "networkidle" });
    const r = await p.evaluate((base) => ({
      styled: getComputedStyle(document.querySelector(".site-header")).position,
      font: getComputedStyle(document.body).fontFamily.split(",")[0],
      katex: document.querySelectorAll(".katex").length,
      figs: document.querySelectorAll("svg.dwg").length,
      offBase: [...document.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href")).filter((h) => { const b = new URL(base).pathname.replace(/\/$/, ""); return b && h !== b && !h.startsWith(b + "/") && !h.startsWith(b + "#"); }),
      overflow: document.documentElement.scrollWidth - innerWidth,
    }), BASE + "/");
    out[`${w}${path}`] = r;
    if (r.styled !== "sticky" && r.styled !== "fixed") out.problems.push(`${w}${path}: header not styled (${r.styled})`);
    if (!r.katex) out.problems.push(`${w}${path}: no math`);
    if (r.offBase.length) out.problems.push(`${w}${path}: links leave the base: ${r.offBase.slice(0, 3)}`);
    if (r.overflow > 0) out.problems.push(`${w}${path}: overflow ${r.overflow}`);
  }
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  const still = await p.evaluate(() => { const i = document.querySelector(".hero-still"); return i ? { ok: i.complete && i.naturalWidth > 0, src: i.currentSrc } : null; });
  out[`${w} still`] = still;
  if (!still?.ok) out.problems.push(`${w}: hero still did not load`);
  if (w === 1440) {
    await p.waitForFunction(() => document.querySelector(".hero-stage")?.dataset.frameloop === "demand", null, { timeout: 40000 }).catch(() => out.problems.push("hero never settled"));
    out.heroLive = await p.evaluate(() => document.querySelector(".hero-stage")?.dataset.live);
    // a hero piece link and a live example
    await p.locator(".kit-legend a, [data-unit-link]").first().click().catch(() => {});
    await p.waitForLoadState("networkidle");
    out.legendWent = p.url();
  }
  await p.goto(BASE + "/units/falling-objects", { waitUntil: "networkidle" });
  await p.locator("#ex-thrown-up .live-pill").nth(0).click();
  out[`${w} live`] = await p.evaluate(() => [...document.querySelectorAll("#ex-thrown-up .marker")].find((e) => e.getClientRects().length)?.textContent);
  const r404 = await p.goto(BASE + "/missing", { waitUntil: "networkidle" });
  out[`${w} 404`] = `${r404.status()} ${await p.title()}`;
  out[`${w} errors`] = bad;
  if (bad.length) out.problems.push(...bad.map((e) => `${w}: ${e}`));
  await p.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
