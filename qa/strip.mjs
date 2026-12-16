// Tile a set of PNGs into one contact strip (uses the browser to compose).
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const [out, ...files] = process.argv.slice(2);
const imgs = files.map((f) => `<img src="data:image/png;base64,${readFileSync(f).toString("base64")}">`).join("");
const b = await chromium.launch({ channel: "msedge", headless: true });
const p = await b.newPage({ viewport: { width: 1600, height: 400 } });
await p.setContent(`<style>body{margin:0;display:flex;gap:6px;align-items:flex-start;background:#888}img{width:${Math.floor(1600 / files.length) - 6}px}</style>${imgs}`);
await p.waitForTimeout(200);
await p.screenshot({ path: out, fullPage: true });
await b.close();
