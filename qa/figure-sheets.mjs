// Captures every worked-example drawing at 2x and lays each unit's out on a contact sheet,
// captioned with the problem, for checking each drawing against its question.
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
const slugs = ["tools-of-physics", "describing-motion", "falling-objects", "newtons-laws", "circular-motion", "work-energy-power", "momentum"];
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
fs.mkdirSync("qa/out/figs", { recursive: true });
let total = 0;
const sheets = [];
for (const slug of slugs) {
  await p.goto(`http://localhost:3217/units/${slug}`, { waitUntil: "networkidle" });
  const items = await p.evaluate(() => [...document.querySelectorAll("article.example")].map((a) => ({
    id: a.id.replace(/^ex-/, ""),
    title: a.querySelector("h3")?.textContent.replace(/^Example \d+: /, "").trim(),
    prompt: a.querySelector(".example-head p")?.textContent.trim(),
    hasFig: !!a.querySelector(".example-fig"),
  })));
  const cells = [];
  for (const it of items) {
    if (!it.hasFig) { cells.push(`<div class="c none"><b>${it.title}</b><p>${it.prompt}</p><i>no drawing</i></div>`); continue; }
    const el = p.locator(`#ex-${it.id} .example-fig`);
    await el.scrollIntoViewIfNeeded();
    // The card fades in on first view; capture it once every ancestor is fully opaque.
    await p.waitForFunction((sel) => { for (let e = document.querySelector(sel); e; e = e.parentElement) if (parseFloat(getComputedStyle(e).opacity) < 1) return false; return true; }, `#ex-${it.id} .example-fig`, { timeout: 5000 });
    await p.waitForTimeout(150);
    const file = path.resolve(`qa/out/figs/${it.id}.png`);
    await el.screenshot({ path: file });
    total++;
    cells.push(`<div class="c"><img src="file:///${file.replace(/\\/g, "/")}"><b>${it.title}</b><p>${it.prompt}</p></div>`);
  }
  const html = `<html><body style="margin:0;background:#fff;font:13px system-ui"><div style="display:grid;grid-template-columns:repeat(3,420px);gap:14px;padding:14px">${cells.join("")}</div>
  <style>.c img{width:420px;display:block;border:1px solid #ddd}.c b{display:block;margin-top:6px}.c p{margin:2px 0 0;color:#444;line-height:1.35}.none{border:1px dashed #bbb;padding:10px}</style></body></html>`;
  const htmlFile = path.resolve(`qa/out/figs/sheet-${slug}.html`);
  fs.writeFileSync(htmlFile, html);
  const q = await b.newPage({ viewport: { width: 1316, height: 400 } });
  await q.goto("file:///" + htmlFile.replace(/\\/g, "/"));
  await q.waitForTimeout(300);
  await q.screenshot({ path: `qa/out/figs/sheet-${slug}.png`, fullPage: true });
  await q.close();
  sheets.push(`${slug}: ${items.filter((i) => i.hasFig).length}/${items.length}`);
}
console.log(sheets.join(" | "), "| total drawings", total);
await b.close();
