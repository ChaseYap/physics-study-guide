// After `next build` with output: "export". Next writes the per-segment prefetch files into nested
// folders (units/momentum/__next.units/$d$slug/__PAGE__.txt), but the browser asks for them by one
// dotted name (units/momentum/__next.units.$d$slug.__PAGE__.txt). A Next server maps one to the
// other; a static host (Netlify, GitHub Pages) can't, so every prefetch 404s and links fall back to
// full page loads. This writes a copy of each file under the dotted name, next to the folder.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "out");
if (!fs.existsSync(root)) process.exit(0);
let made = 0;
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) {
      for (const f of files(full)) {
        const flat = path.join(dir, path.relative(dir, f).split(path.sep).join("."));
        if (!fs.existsSync(flat)) { fs.copyFileSync(f, flat); made++; }
      }
    } else if (e.name !== "_next") walk(full);
  }
};
walk(root);
console.log(`flatten-segments: ${made} prefetch file${made === 1 ? "" : "s"} copied to their dotted names`);
