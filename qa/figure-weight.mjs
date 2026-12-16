// What the worked-example drawings cost each unit page: gzip with and without them
// (markup plus the copy in the inlined server-component payload).
import zlib from "zlib";
const slugs = process.argv.includes("--review") ? ["review"] : ["tools-of-physics", "describing-motion", "falling-objects", "newtons-laws", "circular-motion", "work-energy-power", "momentum"];
let sum = 0;
for (const s of slugs) {
  const html = await (await fetch(s === "review" ? "http://localhost:3217/review" : `http://localhost:3217/units/${s}`)).text();
  const figs = [...html.matchAll(/<figure class="example-fig">[\s\S]*?<\/figure>/g)].map((m) => m[0]);
  const pay = [];
  const key = '\\"className\\":\\"example-fig\\"';
  for (let i = 0; (i = html.indexOf(key, i)) > 0; ) {
    const st = html.lastIndexOf('[\\"$\\",\\"figure\\"', i);
    let d = 0, j = st;
    for (; j < html.length; j++) { if (html[j] === "[") d++; else if (html[j] === "]" && --d === 0) break; }
    pay.push(html.slice(st, j + 1));
    i = j;
  }
  const stripped = [...figs, ...pay].reduce((h, f) => h.replace(f, ""), html);
  const a = zlib.gzipSync(html).length, b = zlib.gzipSync(stripped).length;
  sum += a - b;
  console.log(`${s.padEnd(18)} ${figs.length} drawings  page ${(a / 1024).toFixed(1)} KB gz, drawings +${((a - b) / 1024).toFixed(1)} KB (${(((a - b) / b) * 100).toFixed(0)}%)`);
}
console.log(`total across unit pages +${(sum / 1024).toFixed(1)} KB gz`);
