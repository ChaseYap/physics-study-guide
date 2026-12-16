import { chromium } from "playwright";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const axeSrc = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const b = await chromium.launch({ channel: "msedge", headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const path of ["/", "/review", "/units/tools-of-physics", "/units/falling-objects", "/units/momentum", "/missing"]) {
  await p.goto("http://localhost:3217" + path, { waitUntil: "networkidle" });
  await p.addScriptTag({ content: axeSrc });
  const r = await p.evaluate(async () => {
    const res = await window.axe.run(document, { resultTypes: ["violations"] });
    return res.violations.map((v) => `${v.id}:${v.impact}:${v.nodes.length}`);
  });
  const names = path === "/review" ? await p.$$eval(".drill-choice", (els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim().slice(-40))) : undefined;
  const solBtns = await p.$$eval("button[aria-controls]", (els) => els.slice(0, 2).map((e) => e.innerText.replace(/\s+/g, " ")));
  console.log(path, JSON.stringify({ violations: r, ...(names ? { choiceText: names } : {}), solBtns }));
}
await b.close();
