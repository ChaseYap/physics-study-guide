// Gzipped weight of each unit page: the HTML (with its inlined server-component data) and the
// scripts it loads. Usage: node qa/page-weight.mjs <port> <out.json>
import zlib from "zlib";
import { writeFileSync } from "fs";
const port = process.argv[2] ?? "3217";
const slugs = ["tools-of-physics", "describing-motion", "falling-objects", "newtons-laws", "circular-motion", "work-energy-power", "momentum"];
const out = {};
const js = new Map();
for (const s of slugs) {
  const html = await (await fetch(`http://localhost:${port}/units/${s}`)).text();
  let scripts = 0;
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) {
    if (!js.has(m[1])) js.set(m[1], zlib.gzipSync(Buffer.from(await (await fetch(`http://localhost:${port}${m[1]}`)).arrayBuffer())).length);
    scripts += js.get(m[1]);
  }
  out[s] = { html: zlib.gzipSync(html).length, htmlRaw: html.length, scripts };
}
writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
