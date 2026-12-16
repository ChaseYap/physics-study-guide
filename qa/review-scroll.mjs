// Scroll frame rate on the review page, measured the way the jury tool does (wheel up from the
// bottom, rAF over 2.5 s), as it is and with parts switched off, 3 runs each.
import { chromium } from "playwright";
const variants = {
  asIs: "",
  noDrawings: ".practice-head .example-fig{display:none!important}",
  noContainer: ".practice-body{container-type:normal!important}",
};
const b = await chromium.launch({ channel: "msedge" });
for (const [name, css] of Object.entries(variants)) {
  const runs = [];
  for (let k = 0; k < 3; k++) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto("http://localhost:3217/review", { waitUntil: "networkidle" });
    if (css) await p.addStyleTag({ content: css });
    await p.mouse.move(720, 450);
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(150); }
    await p.waitForTimeout(1200);
    const fpsP = p.evaluate(() => new Promise((res) => {
      let n = 0; const t0 = performance.now(); let worst = 0; let last = t0; const long = [];
      const f = (t) => { n++; const d = t - last; if (d > 30) long.push(Math.round(d)); worst = Math.max(worst, d); last = t; if (t - t0 < 2500) requestAnimationFrame(f); else res({ fps: Math.round((n * 1000) / (t - t0)), worst: Math.round(worst), long }); };
      requestAnimationFrame(f);
    }));
    for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, -500); await p.waitForTimeout(120); }
    runs.push(await fpsP);
    await p.close();
  }
  console.log(name.padEnd(12), runs.map((r) => `${r.fps}fps worst ${r.worst} long[${r.long.join(",")}]`).join(" | "));
}
await b.close();
