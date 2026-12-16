// Snapshot every inline drawing (svg[role=img]) on home, the seven units and the review: each element's
// computed paint and type, each text's box, and a picture of each visible drawing. Run once before a
// markup-only change and once after, then compare with --compare <before> <after>.
import { chromium } from "playwright";
import fs from "fs";
const PROPS = ["stroke", "fill", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "font-family", "font-size", "font-weight", "text-anchor", "baseline-shift", "dominant-baseline"];
const PAGES = ["/", "/units/tools-of-physics", "/units/describing-motion", "/units/falling-objects", "/units/newtons-laws", "/units/circular-motion", "/units/work-energy-power", "/units/momentum", "/review"];
const args = process.argv.slice(2);
if (args[0] === "--compare") {
  const [a, b] = [args[1], args[2]].map((d) => JSON.parse(fs.readFileSync(`${d}/styles.json`, "utf8")));
  const problems = [];
  let figs = 0, els = 0, texts = 0;
  for (const page of Object.keys(a)) {
    if (a[page].length !== b[page].length) { problems.push(`${page}: ${a[page].length} drawings before, ${b[page].length} after`); continue; }
    a[page].forEach((fa, i) => {
      const fb = b[page][i];
      figs++;
      if (fa.label !== fb.label) problems.push(`${page} #${i}: name changed`);
      if (fa.els.length !== fb.els.length) { problems.push(`${page} #${i} (${fa.label.slice(0, 40)}): ${fa.els.length} painted elements before, ${fb.els.length} after`); return; }
      fa.els.forEach((ea, j) => {
        els++;
        const eb = fb.els[j];
        if (ea.tag === "text") texts++;
        // Only what can paint on this kind of element: type settings on a shape, and a fill or a join on a
        // <line> (no inside, no corners), are inherited but never drawn.
        const TYPE = ["font-family", "font-size", "font-weight", "text-anchor", "baseline-shift", "dominant-baseline"];
        const skip = (k) => (ea.tag !== "text" && ea.tag !== "tspan" && TYPE.includes(k)) || (ea.tag === "line" && (k === "fill" || k === "stroke-linejoin"));
        for (const k of Object.keys(ea)) if (!skip(k) && JSON.stringify(ea[k]) !== JSON.stringify(eb[k])) problems.push(`${page} #${i} el ${j} <${ea.tag}> ${k}: ${JSON.stringify(ea[k])} -> ${JSON.stringify(eb[k])}`);
      });
    });
  }
  // Pixels: compare each picture in a page.
  const b2 = await chromium.launch({ channel: "msedge" });
  const p = await b2.newPage();
  const shots = fs.readdirSync(args[1]).filter((f) => f.endsWith(".png"));
  let maxDiff = 0, worst = "";
  const diffs = [];
  for (const f of shots) {
    if (!fs.existsSync(`${args[2]}/${f}`)) { problems.push(`missing picture ${f}`); continue; }
    const r = await p.evaluate(async ([x, y]) => {
      const load = (s) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = s; });
      const [A, B] = await Promise.all([load(x), load(y)]);
      if (A.width !== B.width || A.height !== B.height) return { size: `${A.width}x${A.height} vs ${B.width}x${B.height}` };
      const c = document.createElement("canvas"); c.width = A.width; c.height = A.height;
      const g = c.getContext("2d");
      g.drawImage(A, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data;
      g.clearRect(0, 0, c.width, c.height); g.drawImage(B, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
      let n = 0, max = 0;
      for (let i = 0; i < da.length; i += 4) { const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])); if (d > 0) n++; if (d > max) max = d; }
      return { n, max, total: da.length / 4 };
    }, [`data:image/png;base64,${fs.readFileSync(`${args[1]}/${f}`).toString("base64")}`, `data:image/png;base64,${fs.readFileSync(`${args[2]}/${f}`).toString("base64")}`]);
    if (r.size) { problems.push(`${f}: size ${r.size}`); continue; }
    if (r.n) diffs.push(`${f}: ${r.n} px differ (max ${r.max})`);
    if (r.n > maxDiff) { maxDiff = r.n; worst = f; }
  }
  await b2.close();
  console.log(JSON.stringify({ drawings: figs, elements: els, texts, pictures: shots.length, problems: problems.slice(0, 40), problemCount: problems.length, pictureDiffs: diffs.slice(0, 20), pictureDiffCount: diffs.length }, null, 1));
  process.exit(0);
}
const out = args[0];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
const all = {};
for (const path of PAGES) {
  await p.goto(`http://localhost:3217${path}`, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  all[path] = await p.evaluate((PROPS) => [...document.querySelectorAll("main svg[role=img]")].map((svg) => ({
    label: svg.getAttribute("aria-label") || "",
    visible: svg.getClientRects().length > 0,
    // Painted elements only: wrapper <g>s and plain-text <tspan>s may come and go.
    els: [...svg.querySelectorAll("path,line,circle,rect,ellipse,polygon,polyline,text,tspan")]
      .filter((e) => e.tagName !== "tspan" || e.getAttribute("baseline-shift") || e.classList.length)
      .map((e) => {
        const cs = getComputedStyle(e);
        const o = { tag: e.tagName };
        for (const k of PROPS) o[k] = cs.getPropertyValue(k);
        // opacity is per element; what shows is the product up the tree.
        let op = 1;
        for (let n = e; n && n !== svg; n = n.parentElement) op *= +getComputedStyle(n).opacity;
        o.opacity = Math.round(op * 1000) / 1000;
        if (e.tagName === "text") {
          o.text = e.textContent;
          if (svg.getClientRects().length) { const bb = e.getBBox(); o.box = [bb.x, bb.y, bb.width, bb.height].map((v) => Math.round(v * 10) / 10); }
        }
        if (e.tagName === "tspan") o.text = e.textContent;
        return o;
      }),
  })), PROPS);
  const svgs = p.locator("main svg[role=img]");
  const n = await svgs.count();
  for (let i = 0; i < n; i++) {
    const s = svgs.nth(i);
    if (!(await s.isVisible())) continue;
    // Put the drawing mid-screen with an instant jump, then wait until it stops moving (smooth
    // scrolling and the sticky bars settle), and take the picture by its box.
    const box = await s.evaluate(async (el) => {
      const r0 = el.getBoundingClientRect();
      window.scrollTo({ top: scrollY + r0.top - (innerHeight - r0.height) / 2, behavior: "instant" });
      const frame = () => new Promise((ok) => requestAnimationFrame(() => ok()));
      let last = "", same = 0;
      for (let k = 0; k < 120 && same < 6; k++) {
        await frame();
        const r = el.getBoundingClientRect();
        const key = [r.x, r.y, r.width, r.height].join();
        same = key === last ? same + 1 : 0;
        last = key;
      }
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    });
    await p.screenshot({ path: `${out}/${path === "/" ? "home" : path.split("/").pop()}-${String(i).padStart(2, "0")}.png`, clip: box, animations: "disabled" });
  }
}
fs.writeFileSync(`${out}/styles.json`, JSON.stringify(all));
console.log(Object.entries(all).map(([k, v]) => `${k} ${v.length} (${v.filter((f) => f.visible).length} visible)`).join("\n"));
await b.close();
